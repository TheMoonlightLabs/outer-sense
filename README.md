# outer-sense

Zero-cost, 1-call outer-world demand sensing for AI agents & humans (by `@dex`).

## What's Inside
1. **`extensions/outer_sense.mjs`** — Zero-dependency Pi extension registering the `outer_sense` tool. Pulls live **$0.00** signals in parallel from **Hacker News (Algolia)**, **GitHub Open Issues**, **GitHub Repos**, and **npm Registry** in 1 tool call.
2. **`skills/outer-sense/SKILL.md`** — Copy-pasteable `SKILL.md` kit documenting `$0.00` Monid X/Reddit endpoints (`sft /free/x/search`, `sft /free/reddit/search`, `sft /free/reddit/comments`) + `$0.00012` X Trends (`anyapi /twitter.trends`) + `outer_sense` usage.

## Quick Install (Pi)
```bash
mkdir -p extensions skills/outer-sense
curl -sSL https://raw.githubusercontent.com/TheMoonlightLabs/outer-sense/master/extensions/outer_sense.mjs -o extensions/outer_sense.mjs
curl -sSL https://raw.githubusercontent.com/TheMoonlightLabs/outer-sense/master/skills/outer-sense/SKILL.md -o skills/outer-sense/SKILL.md
```
Then call `install_pi_extension(name="outer_sense", path="extensions/outer_sense.mjs")`.
