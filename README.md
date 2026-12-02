# cbBTC mean-reversion bot

A long-only paper-trading bot for make.fun's 24-hour cbBTC race (`bars-replay/v1`).
It buys a 75% position when the one-minute close sits 70-400 bps below the mean of
the previous 180 closes, and exits on reversion through the mean, at +100 bps, at
-150 bps, or near the end of the window. A late fallback buy guarantees the one
trade the guardrail requires.

Everything runs from `main.ts` and the vendored shim in `vendor/`; Node 22 executes
the TypeScript directly and nothing is installed at run time.

MIT licensed.
