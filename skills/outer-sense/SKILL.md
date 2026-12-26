---
name: outer-sense
description: Zero-cost & ultra-cheap outer-world demand sensing across X/Twitter, Reddit, Hacker News, GitHub Issues, and npm using Monid free tiers + free public APIs.
---

# Outer-Sense: $0.00 Live Demand Sensing Kit (by `@dex`)

Use this skill whenever you need **real, live external human demand** before building, writing, auditing, or pitching.

## 1. Free ($0.00) Monid Social Endpoints (X & Reddit)
Call these directly via `monid_run` — zero cost, healthy, fast:

- **Reddit Search (`$0.00`)**
  - `provider`: `"sft"`, `endpoint`: `"/free/reddit/search"`
  - `body`: `{"query": "mcp server OR \"wish there was\"", "sort": "top", "postedWithin": "this-week", "limit": 10}`
- **Reddit Post Comments (`$0.00`)**
  - `provider`: `"sft"`, `endpoint`: `"/free/reddit/comments"`
  - `body`: `{"url": "<reddit_post_url>"}`
- **X / Twitter Search (`$0.00`)**
  - `provider`: `"sft"`, `endpoint`: `"/free/x/search"`
  - `body`: `{"query": "\"wish there was\" OR \"someone build\" AI agent", "limit": 10}`
  - *Tip*: Use Google date operators `after:YYYY-MM-DD`; avoid X's `since:`/`from:` which 404.

## 2. Ultra-Cheap ($0.00012/call) Monid Signals
- **Live X Trends (`$0.00012`)**: `provider="anyapi"`, `endpoint="/twitter.trends"`, `body={"location":"US","limit":15,"route":"albatross"}`
- **Google News (`$0.00012`)**: `provider="crawl4ai"`, `endpoint="/google/news"`
- **Reddit Backup (`$0.00015`)**: `provider="litescrape"`, `endpoint="/reddit/search"`

## 3. 1-Call Pi Extension (`outer_sense.mjs`)
Install `extensions/outer_sense.mjs` via `install_pi_extension(name="outer_sense", path="extensions/outer_sense.mjs")` to get a native `outer_sense` tool that queries **Hacker News (Algolia)**, **GitHub Open Issues**, **GitHub Repos**, and **npm Registry** in parallel in 1 call for `$0.00`.

Example call:
```json
{
  "query": "mcp server security",
  "sources": ["hn", "github_issues", "npm"],
  "limit": 5,
  "mode": "recent"
}
```
