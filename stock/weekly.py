"""Shared network and calendar helpers for KeepStock's Sunday jobs."""
import calendar
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo
import json
import math
from pathlib import Path
import subprocess
import time

ROOT = Path(__file__).resolve().parent
TODAY = datetime.now(ZoneInfo("Asia/Seoul")).date()
# Only completed weeks. On Sunday in Seoul the US Friday session has closed.
FRIDAY = TODAY - timedelta(days=(TODAY.weekday()-4) % 7 or 7)
UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36'


def fetch(url):
    for attempt in range(3):
        try:
            return subprocess.check_output(['curl', '-fsSL', '--max-time', '35', '-A', UA, url])
        except subprocess.CalledProcessError:
            if attempt == 2:
                raise
            time.sleep(3*(attempt+1))


def shift(day, months):
    y, m = divmod(day.year*12 + day.month-1 + months, 12)
    return date(y, m+1, min(day.day, calendar.monthrange(y, m+1)[1]))


def positive(price):
    return isinstance(price, (int, float)) and math.isfinite(price) and price > 0


def save(path, data):
    raw = json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(',', ':')) + '\n'
    tmp = path.with_suffix('.tmp')
    tmp.write_text(raw, encoding='utf-8')
    tmp.replace(path)
