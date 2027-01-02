#!/usr/bin/env python3
"""Record changes to website folders without overwriting editorial README text."""
import argparse
import datetime as dt
from collections import defaultdict
from pathlib import Path, PurePosixPath
import re
import subprocess
from urllib.parse import quote

BEGIN = "<!-- keep121-menu-log:begin -->"
END = "<!-- keep121-menu-log:end -->"
CURSOR = re.compile(r"<!-- keep121-menu-through: ([0-9a-f]{40}) -->")
REPO = "https://github.com/holyjoekang/keep121"
ORIGIN = "https://keep121.co.kr/"
KST = dt.timezone(dt.timedelta(hours=9))
# Index pages and flat HTML submenus are discovered from the committed tree.
# Builders may live outside their destination. Generated output also counts.
BUILDERS = {
    "scripts/build_signal_book.cjs": "signal/book",
    "scripts/signal_ax/": "signal/ax",
    "scripts/gtm/build_vietnam": "signal/gtm/vietnam",
    "scripts/gtm/vietnam-": "signal/gtm/vietnam",
    "scripts/gtm/": "signal/gtm",
    "scripts/agents/": "signal/agents",
    "scripts/cases_i18n/": "signal/cases",
    "scripts/build_cases": "signal/cases",
    "scripts/build_btu_targets.cjs": "signal/cases/smart-btu",
    "scripts/smart_btu.json": "signal/cases/smart-btu",
    "scripts/build_signal_journey": "signal",
    "scripts/guide_": "guide",
    "scripts/publish_guide": "guide",
    "scripts/expert_media/": "expert",
    "scripts/refresh_goodnews": "news",
    "scripts/keepnews_": "news",
    "scripts/signal_": "signal",
    "scripts/build_expert": "expert",
    "scripts/build_home": "home",
    "scripts/keeptrend": "trend",
    "scripts/news": "news",
}

def git(*args):
    return subprocess.check_output(["git", *args]).decode("utf-8")

def menu_dirs(names):
    return {PurePosixPath(s).parent for s in names
            if s.lower().endswith((".html", ".htm"))
            and not any(p.startswith(".") for p in PurePosixPath(s).parts)}

def owners(name, menus):
    path = PurePosixPath(name)
    if path.name.lower() == "readme.md" or any(p.startswith(".") for p in path.parts):
        return set()
    dirs = {d for d in path.parents if d.parts and d in menus}
    if name.startswith("scripts/"):
        for pattern, dest in BUILDERS.items():
            if name.startswith(pattern):
                target = PurePosixPath(dest)
                dirs.update(d for d in (target, *target.parents) if d in menus and d.parts)
                break
    if dirs or (len(path.parts) == 1 and path.suffix.lower() in {".html", ".htm", ".js", ".css", ".json"}) or path.parts[0] in {"assets", "data", "content"}:
        dirs.add(PurePosixPath("."))
    return dirs

def readable(text, limit=100):
    text = " ".join(text.split())
    text = text[:limit] + ("…" if len(text)>limit else "")
    text = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    return re.sub(r"([\\\[\]*_|~\x60])", r"\\\1", text)

def file_for(folder):
    dest = Path(folder) / "README.md"
    if any(p.is_symlink() for p in (dest, *dest.parents)):
        raise ValueError(f"Refusing symlink {dest}")
    return dest

def read(dest):
    return dest.read_bytes().decode("utf-8") if dest.exists() else ""

def split_block(source):
    if BEGIN not in source and END not in source:
        nl = "\r\n" if "\r\n" in source else "\n"
        return source + (nl if source.endswith("\n") else nl*2), "", nl
    if source.count(BEGIN)!=1 or source.count(END)!=1 or source.index(END)<source.index(BEGIN):
        raise ValueError("Incomplete or repeated README history markers")
    before, _, rest = source.partition(BEGIN)
    body, _, after = rest.partition(END)
    return before, body, after

def render(folder, updates, through, tracked):
    dest = file_for(folder)
    old = read(dest)
    if not old:
        route = quote(folder.as_posix(), safe="/")
        old = f"# Keep121 · {readable(folder.as_posix())}\n"
        if (folder / "index.html").as_posix() in tracked:
            old += f"\n[운영 화면]({ORIGIN}{route}/)\n"
    before, body, after = split_block(old)
    lines = [s for s in body.splitlines() if s.startswith("| 20")]
    for revision, date, subject, names in updates:
        shown = ", ".join(readable(s, 62) for s in sorted(names)[:3])
        if len(names)>3:
            shown += f" 외 {len(names)-3}개"
        link = f"[{revision[:8]}]({REPO}/commit/{revision})"
        lines = [s for s in lines if "/commit/"+revision+")" not in s]
        lines.insert(0, f"| {date} | {readable(subject)} | {shown} | {link} |")
    block = [BEGIN]
    if not folder.parts:
        block.append(f"<!-- keep121-menu-through: {through} -->")
    block += ["## 최근 메뉴 변경", "", "한국 시간 기준으로 최근 변경 5건을 표시합니다. 커밋에서 전체 수정 내용을 확인할 수 있습니다.", "",
              "| 반영 시각 | 변경 내용 | 주요 파일 | 커밋 |", "|---|---|---|---|", *lines[:5], END]
    nl = "\r\n" if "\r\n" in old else "\n"
    return dest, before + nl.join(block) + after

def collect(base, menus):
    changes = defaultdict(list)
    revisions = git("rev-list", "--first-parent", "--reverse", base+"..HEAD").split()
    through = base
    for rev in revisions:
        diff = git("diff", "--no-renames", "--name-only", "-z", rev+"^1", rev, "--").split("\0")
        groups = defaultdict(set)
        for name in filter(None, diff):
            for folder in owners(name, menus):
                groups[folder].add(PurePosixPath(name).relative_to(folder).as_posix()
                                   if PurePosixPath(name).is_relative_to(folder) else name)
        if not groups:
            continue
        through = rev
        stamp, subject, body = git("show", "-s", "--format=%ct%n%s%n%b", rev).split("\n", 2)
        if subject.startswith("Merge pull request #") and body.strip():
            subject = subject.split()[3] + " " + body.strip().splitlines()[0]
        date = dt.datetime.fromtimestamp(int(stamp), KST).strftime("%Y-%m-%d %H:%M")
        for folder, names in groups.items():
            changes[folder].append((rev,date,subject,names))
    return changes, through

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--before", help="Initial main commit (full SHA) if no cursor exists")
    parser.add_argument("--stage", action="store_true")
    parser.add_argument("--check", action="store_true")
    args=parser.parse_args()
    if git("rev-parse","--show-prefix").strip():
        parser.error("run from repository root")
    root = read(file_for(PurePosixPath(".")))
    cursor = CURSOR.search(split_block(root)[1])
    base = cursor.group(1) if cursor else args.before
    if not base or not re.fullmatch("[0-9a-f]{40}",base):
        parser.error("initial run requires --before with a full commit SHA")
    subprocess.run(["git","merge-base","--is-ancestor",base,"HEAD"],check=True)
    tracked = set(git("ls-tree","-r","--name-only","-z","HEAD").split("\0"))
    menus = menu_dirs(tracked)
    changes, through = collect(base, menus)
    pending = []
    for folder in sorted(changes):
        dest, result = render(folder, changes[folder], through, tracked)
        if result!=read(dest):
            pending.append((dest,result))
    for dest, result in pending:
        print(dest.as_posix())
        if not args.check:
            dest.parent.mkdir(parents=True,exist_ok=True)
            dest.write_bytes(result.encode("utf-8"))
    if args.check and pending:
        raise SystemExit(1)
    if args.stage and pending:
        subprocess.run(["git","--literal-pathspecs","add","--sparse","--",*[str(d) for d,_ in pending]],check=True)

if __name__=="__main__":
    main()
