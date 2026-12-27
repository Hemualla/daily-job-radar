"""Serial read-only probes. Never persist job text or contact details."""
from collections import Counter
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
import html
import json
import re
import time
import urllib.error
import urllib.request

IST = ZoneInfo("Asia/Kolkata")


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def fetch(url):
    time.sleep(1)
    start = time.monotonic()
    try:
        request = urllib.request.Request(url, headers={"User-Agent": "DailyJobRadar/phase1 personal research"})
        with urllib.request.build_opener(NoRedirect).open(request, timeout=20) as response:
            data = response.read(12_000_001)
            print(response.status, len(data), 'bytes', response.headers.get('X-RateLimit-Remaining'))
            if len(data) > 12_000_000:
                return None
            return json.loads(data)
    except urllib.error.HTTPError as error:
        print('HTTP', error.code)
        if error.code in (401, 403, 429):
            raise SystemExit('Stop on access or rate restriction')
    except (OSError, ValueError) as error:
        print(type(error).__name__, getattr(error, 'reason', 'transport or format error'))
    finally:
        print('elapsed ms', round(1000*(time.monotonic()-start)))


def count(title, place, description, url, stamp, remote=False):
    now = datetime.now(IST)
    text = html.unescape(re.sub('<[^>]+>', ' ', description or ''))
    india = bool(re.search(r'\b(india|bengaluru|bangalore|hyderabad|chennai|pune|mumbai|gurugram|gurgaon|noida)\b', place, re.I))
    result = Counter(rows=1, india_hint=india, remote_india_hint=india and remote,
                     internship=bool(re.search(r'\bintern(ship)?\b', title, re.I)),
                     early=bool(re.search(r'\b(junior|graduate|fresher|trainee|entry.level|new grad)\b', title, re.I)),
                     description=bool(text.strip()), link=str(url).startswith('https://'),
                     cohort_review=bool(re.search(r'2027.{0,20}(batch|graduate)|class of 2027', text, re.I)),
                     contact_hint=bool(re.search(r'(send (your )?(cv|resume)|to apply|hiring contact).{0,70}[\w.-]+@[\w.-]+', text, re.I)))
    if stamp:
        try:
            date = datetime.fromisoformat(stamp)
            if date.tzinfo and date <= now:
                result.update(dated=1, today=date.astimezone(IST).date()==now.date(),
                              day=now-date<=timedelta(days=1), week=now-date<=timedelta(days=7))
        except (ValueError, TypeError):
            pass
    return result
