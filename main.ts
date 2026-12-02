// cbBTC mean-reversion bot for the make.fun 24-hour paper-trading race (bars-replay/v1).
//
// Long only, at most one position. It keeps the last LOOKBACK one-minute closes, buys
// after a DIP_BPS pullback below their mean (skipping crashes deeper than MAX_DIP_BPS),
// and exits when the price reverts through the mean, at TAKE_BPS profit, at STOP_BPS
// loss, or near the end of the window. A late fallback buy guarantees the one trade
// the race guardrail needs even on a window that never dips enough for the signal.
//
// Deterministic by construction: no clock, no randomness, no environment.

import { runBars, BPS } from './vendor/makefun-bars.ts';

const SYMBOL = 'CBBTC';
/** Closes in the mean: 3 hours of one-minute bars. */
const LOOKBACK = 180;
/** Buy when the close is this far below the mean... */
const DIP_BPS = 70n;
/** ...but skip a one-bar repricing deeper than this, which is not a dip to buy. */
const MAX_DIP_BPS = 400n;
/** Take the profit once the position is this far up. */
const TAKE_BPS = 100n;
/** Cut the position once it is this far down. */
const STOP_BPS = 150n;
/** Share of equity a signal buy may take. */
const SIZE_BPS = 7500n;
/** The forced fallback trade risks less: it exists only to meet the one-trade guardrail. */
const FALLBACK_SIZE_BPS = 5000n;
/** Buy this late if the signal never fired, so the run has its one trade. */
const FALLBACK_SEQ = 1200;
/** Close any open position by this batch; the harness flattens the rest after it. */
const LAST_SEQ = 1428;
const MAX_SLIPPAGE_BPS = 200;

const closes: number[] = [];
let traded = false;

await runBars({
  onBatch(state, batch) {
    for (const fill of batch.fills) {
      if (fill.side === 'buy' && fill.status === 'filled') traded = true;
    }
    for (const bar of batch.bars) {
      if (bar.symbol !== SYMBOL) continue;
      closes.push(Number(bar.c));
      if (closes.length > LOOKBACK) closes.shift();
    }

    const close = state.close(SYMBOL);
    if (close === null) return [];
    const held = state.positions.get(SYMBOL);
    const mean = closes.length >= LOOKBACK
      ? closes.reduce((sum, value) => sum + value, 0) / closes.length
      : null;

    if (held !== undefined && held.qty > 0n) {
      const value = state.value(SYMBOL, held.qty);
      const cost = held.cost > 0n ? held.cost : 1n;
      const pnlBps = ((value - cost) * BPS) / cost;
      const reverted = mean !== null && Number(close) > mean;
      if (reverted || pnlBps >= TAKE_BPS || pnlBps <= -STOP_BPS || state.seq >= LAST_SEQ) {
        return [{ side: 'sell', symbol: SYMBOL, qty: held.qty, max_slippage_bps: MAX_SLIPPAGE_BPS }];
      }
      return [];
    }

    const dipBps = mean === null ? null : ((mean - Number(close)) * Number(BPS)) / mean;
    let enter = dipBps !== null && dipBps >= Number(DIP_BPS) && dipBps <= Number(MAX_DIP_BPS);
    const fallback = !traded && state.seq >= FALLBACK_SEQ;
    if (fallback) enter = true;
    if (!enter) return [];

    const sizeBps = fallback ? FALLBACK_SIZE_BPS : SIZE_BPS;
    const notional = (state.equity * sizeBps) / BPS;
    if (notional < 1_000_000n) return [];
    return [{ side: 'buy', symbol: SYMBOL, notional_quote_units: notional, max_slippage_bps: MAX_SLIPPAGE_BPS }];
  },
});
