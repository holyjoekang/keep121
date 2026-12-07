"""Apply and validate static social sharing metadata. No network required."""
from html import escape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1] / "expert"
MANIFEST = ROOT / "share-metadata.json"
BASE = "https://keep121.co.kr/expert/"
START = "<!-- KeepExpert share metadata -->"
END = "<!-- /KeepExpert share metadata -->"
MIMES = {".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp"}
LOCALES = {"en":"en_US", "ko":"ko_KR", "zh":"zh_CN"}

def block(path, row):
    route = path[:-10] if path.endswith("index.html") else path
    url, image = BASE + route, BASE + row["image"]
    fields = [("name","description",row["description"]),("property","og:type",row["type"]),
        ("property","og:site_name","KeepExpert"),("property","og:locale",LOCALES[row["lang"]]),
        ("property","og:title",row["title"]),("property","og:description",row["description"]),
        ("property","og:url",url),("property","og:image",image),("property","og:image:secure_url",image),
        ("property","og:image:type",MIMES[Path(row["image"]).suffix]),
        ("property","og:image:alt",row["alt"])]
    if row.get("width") and row.get("height"):
        fields += [("property","og:image:width",str(row["width"])),("property","og:image:height",str(row["height"]))]
    fields += [("name","twitter:card","summary_large_image" if row.get("width",0)>=600 else "summary"),("name","twitter:title",row["title"]),
        ("name","twitter:description",row["description"]),("name","twitter:image",image),("name","twitter:image:alt",row["alt"])]
    return START + '<link rel="canonical" href="' + escape(url,quote=True) + '">' + "".join(
        '<meta '+a+'="'+k+'" content="'+escape(v,quote=True)+'">' for a,k,v in fields) + END

def render(path, source, row):
    start, close = re.search(r"<head(?:\s[^>]*)?>", source, re.I), re.search(r"</head>",source,re.I)
    if not start or not close: raise ValueError("No HTML head: "+path)
    head = source[start.end():close.start()]
    head = re.sub(re.escape(START)+r"[\s\S]*?"+re.escape(END), "", head)
    head = re.sub(r'<meta\b[^>]*\b(?:property|name)\s*=\s*["\'](?:og:[^"\']+|twitter:[^"\']+|description)["\'][^>]*>',"",head,flags=re.I)
    head = re.sub(r'<link\b[^>]*\brel\s*=\s*["\']canonical["\'][^>]*>',"",head,flags=re.I)
    return source[:start.end()] + head + block(path,row) + source[close.start():]

class Head(HTMLParser):
    def __init__(self):
        super().__init__(); self.meta={}; self.canonical=[]; self.in_head=False
    def handle_starttag(self, tag, attrs):
        if tag=="head": self.in_head=True
        if not self.in_head: return
        a=dict(attrs)
        if tag=="meta":
            k=a.get("property",a.get("name",""))
            if k.startswith(("og:","twitter:")) or k=="description":
                self.meta.setdefault(k,[]).append(a.get("content",""))
        if tag=="link" and a.get("rel")=="canonical": self.canonical.append(a.get("href"))
    def handle_endtag(self,tag):
        if tag=="head": self.in_head=False

def validate_asset(row):
    p=ROOT / row["image"]; b=p.read_bytes()
    if p.suffix==".jpg": assert b[:2]==b"\xff\xd8" and b[-2:]==b"\xff\xd9",p
    elif p.suffix==".png": assert b[:8]==b"\x89PNG\r\n\x1a\n",p
    elif p.suffix==".webp": assert b[:4]==b"RIFF" and b[8:12]==b"WEBP",p
    else: raise AssertionError(p)
    assert len(b)>1000, p
    # Personal pages use the person's own photo card; service pages use the common KeepExpert card.
    assert p.suffix==".jpg" and jpeg_size(b)==(row["width"],row["height"])==(1200,630), row
    if row["type"]=="profile":
        assert re.search(r"/share-card(-[a-z]{2})?\.jpg$", row["image"]), row
    else: assert row["image"]=="assets/share-expert-card.jpg" or re.search(r"/share-card(-[a-z]{2})?\.jpg$", row["image"]),row

def jpeg_size(b):
    i=2
    while i<len(b):
        assert b[i]==0xFF; marker=b[i+1]; size=int.from_bytes(b[i+2:i+4],"big")
        if marker in (0xC0,0xC1,0xC2): return int.from_bytes(b[i+7:i+9],"big"), int.from_bytes(b[i+5:i+7],"big")
        i+=2+size
    raise AssertionError("no JPEG size")

def sync(check=False):
    manifest=json.loads(MANIFEST.read_text(encoding="utf-8"))
    expected={str(p.relative_to(ROOT)).replace("\\","/") for p in ROOT.rglob("*.html") if p.name!="landing.html"}
    assert set(manifest)==expected, (expected-set(manifest),set(manifest)-expected)
    for path,row in manifest.items():
        p=ROOT/path; source=p.read_text(encoding="utf-8")
        updated=render(path,source,row)
        if check:
            assert updated==source, "Stale share metadata: "+path
        elif updated!=source: p.write_text(updated,encoding="utf-8")
        parsed=Head(); parsed.feed(updated)
        assert all(len(v)==1 and v[0] for v in parsed.meta.values()),path
        assert parsed.meta["og:title"]==[row["title"]] and parsed.meta["og:description"]==[row["description"]],path
        assert parsed.meta["og:image"]==[BASE+row["image"]],path
        assert parsed.meta["twitter:image"]==parsed.meta["og:image"],path
        assert parsed.canonical==parsed.meta["og:url"],path
        validate_asset(row)
    print(f"KeepExpert social metadata: {len(manifest)} pages, {sum(r['type']=='profile' for r in manifest.values())} profile routes passed")

if __name__=="__main__": sync("--check" in sys.argv)
