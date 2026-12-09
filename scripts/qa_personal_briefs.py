"""Validate identities and editions independently of the reader UI."""
import json
from html import unescape
import re
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1] / "expert"
read = lambda path: json.loads(path.read_text(encoding="utf-8"))
profiles = read(ROOT / "demos/profiles.json")
assert len(profiles) == 12
owners = {p["slug"]: (p["profileId"], p["name"]) for p in profiles}
showcases = {"bycho": ("boo-yun-cho", "조부연"), "mjsong": ("myungjoo-song", "송명주"), "harry": ("harry-kang", "Harry (BS) KANG")}
latest = read(ROOT / "brief/latest.json")
assert re.fullmatch(r"\d{4}-\d{2}-\d{2}", latest["date"])
assert latest == read(ROOT / "brief/archive" / (latest["date"] + ".json")), "archive/latest differ"
assert latest["schemaVersion"] == 2
assert latest["status"] in {"regular", "preview"}
# Preserve historical editions; enforce the new duration for new publications.
assert latest["targetMinutes"] == (10 if latest["date"] >= "2026-12-08" else 19), "unexpected editorial duration"
assert len({value[0] for value in (owners | showcases).values()}) == 15

editors = read(ROOT / "brief/editors.json")
registry = {editor["profileId"]: editor for editor in editors}
assert len(registry) == len(editors) == 15
assert len({editor["beat"] for editor in editors}) == 15
assert {e["profileId"] for e in editors if e.get("profileEdition") == "global"} == {"boo-yun-cho", "harry-kang"}
assert all(e.get("profileEdition") == "korean" and e.get("profileLanguages") == ["ko"] for e in editors if e["profileId"] not in {"boo-yun-cho", "harry-kang"})
trend_dir = ROOT / "brief/trends" / latest["date"]
rolling = latest.get("rolling") is True
if rolling:
    changed = latest.get("updatedProfiles")
    assert isinstance(changed, list) and changed and len(changed) == len(set(changed)) and set(changed) <= set(registry)
    assert {f.stem for f in trend_dir.glob("*.json")} == set(changed), "wrong changed trend files"
else:
    assert {f.stem for f in trend_dir.glob("*.json")} == set(registry), "missing or extra personal trend file"
all_lists = set()
for group, roster, folder in [("profiles", owners, ROOT / "demos"), ("showcases", showcases, ROOT)]:
    briefs = latest[group]
    assert {p["slug"] for p in briefs} == set(roster) and len(briefs) == len(roster)
    assert len({p["summary"]["action"] for p in briefs}) == len(briefs)
    for p in briefs:
        slug = p["slug"]
        assert (p["profileId"], p["name"]) == roster[slug], slug
        page = (folder / slug / "index.html").read_text(encoding="utf-8")
        reader = (folder / slug / "brief.html").read_text(encoding="utf-8")
        for html in [page, reader]:
            assert f'data-person="{p["profileId"]}"' in html and f'data-owner="{p["name"]}"' in html, slug
        assert p["anchor"] in unescape(page) and re.fullmatch(r"#[\w-]+", p["anchorHref"]), slug
        assert f'id="{p["anchorHref"][1:]}"' in page and 'href="brief.html"' in page, slug
        editor = registry[p["profileId"]]
        assert (editor["name"], editor["slug"]) == (p["name"], slug), slug
        issue_day = p.get("issueDate", latest["date"])
        assert date.fromisoformat(issue_day) <= date.fromisoformat(latest["date"]), slug
        if rolling:
            assert all(k in p for k in ("issueDate", "asOf", "targetMinutes", "status")), slug
            assert (issue_day == latest["date"]) == (p["profileId"] in changed), slug
        issue = read(ROOT / "brief/trends" / issue_day / (p["profileId"] + ".json"))
        assert issue["date"] == issue_day and issue["schemaVersion"] == 1, slug
        assert all(issue[key] == p[key] for key in ("profileId", "slug", "name")), slug
        trends = issue["trends"]
        assert len(trends) == 10, slug
        for key in ("title", "url", "fact", "implication"):
            assert len({item[key].strip() for item in trends}) == 10, (slug, key)
        for item in trends:
            assert all(isinstance(item.get(key), str) and item[key].strip() for key in ("title","fact","implication","sourceTitle","url","date")), slug
            parsed = urlsplit(item["url"])
            assert parsed.scheme == "https" and parsed.hostname, slug
            assert date.fromisoformat(item["date"]) <= date.fromisoformat(issue["date"]), (slug, item["date"])
        if rolling and p["profileId"] in changed:
            updates = [item["updatedAt"] for item in trends]
            assert updates == sorted(updates, reverse=True), (slug, "rolling order")
            assert updates[0] == issue_day, (slug, "no new items")
            for item in trends:
                assert date.fromisoformat(item["date"]) <= date.fromisoformat(item["updatedAt"]) <= date.fromisoformat(issue_day), slug
        sources = frozenset(item["url"] for item in trends)
        assert sources not in all_lists, "reused editorial selection: " + slug
        all_lists.add(sources)
        heading = "Daily Brief for " + p["name"] if editor.get("language") == "en" else p["name"] + "님을 위한 Daily Brief"
        assert heading in page and f"<h1>{heading}</h1>" in reader, slug
        summary = p["summary"]
        assert all(summary[k].strip() for k in ("signal", "action")), slug
        assert len(summary["signal"]) + len(summary["action"]) <= 150, slug
        assert len(p["sections"]) == 6 and all(s["body"].strip() for s in p["sections"]), slug
        assert p["sourceIds"] and len(p["sourceIds"]) == len(set(p["sourceIds"])), slug
        for key in p["sourceIds"]:
            source = latest["sources"][key]
            assert urlsplit(source["url"]).scheme in {"https", "http"} and source["date"] and source["title"], slug
        assert p.get("status", latest["status"]) in {"regular", "preview"}
        if editor.get("language") == "en":
            assert p.get("language") == "en" and 'lang="en"' in page and 'lang="en"' in reader
        if p["profileId"] == "harry-kang":
            assert editor.get("languages") == ["en", "ko", "zh"]
            assert (ROOT / "harry/portrait-bs.webp").read_bytes()[:4] == b"RIFF"
            for lang in ("ko", "zh"):
                translated = p["translations"][lang]
                assert all(translated[k].strip() for k in ("role", "anchor", "headline"))
                assert all(translated["summary"][k].strip() for k in ("signal", "action"))
                assert len(translated["summary"]["signal"]) + len(translated["summary"]["action"]) <= 150
                assert len(translated["sections"]) == 6 and all(s["title"].strip() and s["body"].strip() for s in translated["sections"])
                localized = issue["translations"][lang]
                assert len(localized) == 10
                assert all(all(t[k].strip() for k in ("title", "fact", "implication", "sourceTitle")) for t in localized)
                assert len({t["title"] for t in localized}) == 10
                localized_page = (ROOT / "harry" / (lang + ".html")).read_text(encoding="utf-8")
                localized_reader = (ROOT / "harry" / ("brief-" + lang + ".html")).read_text(encoding="utf-8")
                assert f'lang="{lang}"' in localized_page and f'lang="{lang}"' in localized_reader
                assert translated["anchor"] in unescape(localized_page)
                assert f'data-owner="{p["name"]}"' in localized_page and f'data-owner="{p["name"]}"' in localized_reader
        if p.get("status", latest["status"]) == "regular":
            assert len(p["sourceIds"]) >= 5, slug
            if p.get("targetMinutes", latest["targetMinutes"]) == 10:
                total = " ".join([s["body"] for s in p["sections"]] + [item["fact"] + " " + item["implication"] for item in trends])
                if editor.get("language") == "en":
                    assert 1500 <= len(total.split()) <= 2200, (slug, "10-minute word count")
                else:
                    assert 2500 <= len(total) <= 4000, (slug, "10-minute character count")
            else:
                assert sum(len(s["body"]) for s in p["sections"]) >= 4500, slug
print("12 demo profiles and 3 independent showcases: 150 personal trends, sources, titles, summary, routes and archive passed.")
