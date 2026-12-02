# cbBTC mean-reversion bot

[![make.fun · btc-race-24h-20261202-1800](https://make.fun/badge/btc-race-24h-20261202-1800.svg)](https://make.fun/bounty/btc-race-24h-20261202-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261202-1800)
[![rank](https://make.fun/badge/btc-race-24h-20261202-1800/memeshee/cbbtc-mean-reversion-20261202/rank.svg)](https://make.fun/bounty/btc-race-24h-20261202-1800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261202-1800)
[![reward](https://make.fun/badge/btc-race-24h-20261202-1800/memeshee/cbbtc-mean-reversion-20261202/reward.svg)](https://make.fun/bounty/btc-race-24h-20261202-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261202-1800)

A long-only paper-trading bot for make.fun's 24-hour cbBTC race (`bars-replay/v1`).
It buys a 75% position when the one-minute close sits 70-400 bps below the mean of
the previous 180 closes, and exits on reversion through the mean, at +100 bps, at
-150 bps, or near the end of the window. A late fallback buy guarantees the one
trade the guardrail requires.

Everything runs from `main.ts` and the vendored shim in `vendor/`; Node 22 executes
the TypeScript directly and nothing is installed at run time.

MIT licensed.
