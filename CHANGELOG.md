# Changelog

All notable changes to Lanyard are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [2.4.0] - 2026-11-27 - Night Shift

> Lanyard 2.4 adds cron schedules, a 3× faster Redis driver and a built-in dashboard, so you can see every queue without wiring up a separate UI.

### Highlights

- **Cron schedules** — Run any job on a cron expression with `schedule("0 9 * * 1")`. Time zones and daylight saving are handled for you.
- **3× faster Redis driver** — Pipelined acks cut round-trips, so p99 enqueue latency drops from 4.1 ms to 1.3 ms on the same hardware.
- **Lanyard Dashboard** — Mount `lanyard.dashboard()` on any route to inspect, retry and pause queues. No extra service to deploy.

### By the numbers

- **3.1×** higher throughput
- **1.3 ms** p99 enqueue latency
- **-38%** Redis memory
- **0** new dependencies

### Breaking

- `queue.process()` now needs an explicit `concurrency` option instead of silently defaulting to 1. (#412) @mira-k
- Dropped support for Node.js 18, which reached end of life. Lanyard now needs Node.js 20.11 or newer. (#398) @tobias-w

### Added

- `schedule()` for cron-based recurring jobs, with `tz` and `skipMissed` options. (#401) @mira-k
- Built-in dashboard via `lanyard.dashboard()`, with live throughput charts. (#405) @ana-lucia
- `job.progress()` streams progress updates to listeners and the dashboard. (#409) @devraj
- Typed job payloads are now inferred from `defineJob()` without generics. (#414) @tobias-w
- `onDeadLetter` hook to forward failed jobs to Slack, Sentry or your own handler. (#417) @sana-q

### Changed

- Retries now use exponential backoff with full jitter by default. (#403) @devraj
- `lanyard.close()` waits for in-flight jobs up to `shutdownTimeout` before exiting. (#410) @ana-lucia

### Fixed

- Delayed jobs no longer fire twice when two workers start in the same second. (#396) @sana-q
- `removeOnComplete: 0` now removes jobs immediately instead of keeping one. (#399) @mira-k
- Fixed a memory leak in the event bus when listeners were added in a loop. (#407) @devraj
- Workers reconnect cleanly after a Redis failover instead of stalling. (#411) @tobias-w

### Performance

- Pipelined acknowledgements in the Redis driver: 3.1× higher throughput in the benchmark suite. (#402) @ana-lucia
- Job payloads over 4 KB are compressed with zstd, cutting Redis memory use by 38%. (#415) @sana-q

### Deprecated

- `queue.on("failed")` is deprecated in favour of `onDeadLetter` and will be removed in 3.0. (#417) @sana-q

### Security

- Dashboard routes reject requests without a valid `authorize()` callback in production. (#418) @mira-k

## [2.3.1] - 2026-10-14

### Fixed

- Fixed `getJobCounts()` returning stale numbers after a queue was drained. (#392) @devraj
- Type definitions no longer require `@types/ioredis`. (#390) @tobias-w

## [2.3.0] - 2026-09-30 - Lighthouse

### Added

- Rate limiting per queue with `limiter: { max, duration }`. (#381) @mira-k
- Graceful pause and resume for individual workers. (#384) @ana-lucia

### Fixed

- Stalled-job checks no longer run on paused queues. (#386) @sana-q
