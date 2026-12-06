# KeepTrend / KeepNews short routes

- KeepTrend: `/trend/`, `/trend/2027/`, `/trend/jokes/`.
- KeepNews: `/news/`; issue links retain `?date=YYYY-MM-DD`.
- Brand names, quiz history, saved-news keys, content and service design remain unchanged.
- The previous `/keeptrend/` and `/keepnews/` HTML entry points redirect with query strings and fragments. Canonical metadata points at the new URLs. This is a static-host HTML/JavaScript redirect, not an HTTP 301.
- Existing non-HTML assets and JSON remain at legacy paths for older consumers.
- The weekly GitHub workflow writes `trend/weekly-news.json` plus its compatibility copy `keeptrend/weekly-news.json`.
- KeepNews reads canonical and legacy issue JSON in parallel and selects the newest valid edition, then `updatedAt`; equal copies prefer the new path. Archive date lists are combined. This allows an external publisher still writing `keepnews/` to continue reaching the new site.
- External KeepNews automation configuration was not verified or changed by this migration. Future publishers should write `news/latest.json` and `news/archive/`, retaining compatibility copies if older clients depend on them.
- Re-run `python scripts/migrate_trend_news.py` safely; existing new-route content is preserved and legacy HTML redirects are regenerated.
