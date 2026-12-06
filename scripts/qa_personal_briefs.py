"""Validate identities and editions independently of the reader UI."""
import json
import re
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1] / "expert"
read = lambda path: json.loads(path.read_text(encoding="utf-8"))
profiles = read(ROOT / "demos/profiles.json")
assert len(profiles) == 12
owners = {p["slug"]: (p["profileId"], p["name"]) for p in profiles}
showcases = {"bycho": ("boo-yun-cho", "조부연"), "mjsong": ("myungjoo-song", "송명주")}
latest = read(ROOT / "brief/latest.json")
assert re.fullmatch(r"\d{4}-\d{2}-\d{2}", latest["date"])
assert latest == read(ROOT / "brief/archive" / (latest["date"] + ".json")), "archive/latest differ"
assert latest["schemaVersion"] == 2
assert latest["status"] in {"regular", "preview"}
assert len({value[0] for value in (owners | showcases).values()}) == 14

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
        assert p["anchor"] in page and re.fullmatch(r"#[\w-]+", p["anchorHref"]), slug
        assert f'id="{p["anchorHref"][1:]}"' in page and 'href="brief.html"' in page, slug
        summary = p["summary"]
        assert all(summary[k].strip() for k in ("signal", "action")), slug
        assert len(summary["signal"]) + len(summary["action"]) <= 150, slug
        assert len(p["sections"]) == 6 and all(s["body"].strip() for s in p["sections"]), slug
        assert p["sourceIds"] and len(p["sourceIds"]) == len(set(p["sourceIds"])), slug
        for key in p["sourceIds"]:
            source = latest["sources"][key]
            assert urlsplit(source["url"]).scheme in {"https", "http"} and source["date"] and source["title"], slug
        if latest["status"] == "regular":
            assert len(p["sourceIds"]) >= 5 and sum(len(s["body"]) for s in p["sections"]) >= 4500, slug
print("12 demo profiles and 2 independent showcases: identity, summary, evidence, routes and archive passed.")
