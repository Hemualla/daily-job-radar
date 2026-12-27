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


class Restricted(Exception):
    """Stop this provider while allowing independent providers to run."""


def fetch(url):
    time.sleep(1)
    start = time.monotonic()
    size = 0
    status = 'transport'
    try:
        request = urllib.request.Request(url, headers={"User-Agent": "DailyJobRadar/1B personal research"})
        with urllib.request.build_opener(NoRedirect).open(request, timeout=30) as response:
            status = response.status
            data = response.read(24_000_001)
            size = len(data)
            if size > 24_000_000:
                print('payload cap')
                return None
            return json.loads(data)
    except urllib.error.HTTPError as error:
        status = error.code
        if status in (401, 403, 429):
            raise Restricted(status) from error
    except (OSError, ValueError) as error:
        print(type(error).__name__, getattr(error, 'reason', 'transport or format error'))
    finally:
        print('HTTP', status, 'bytes', size, 'ms', round(1000*(time.monotonic()-start)))


def count(title, place, description, url, stamp, remote=False, *, intern=False, entry=False):
    now = datetime.now(IST)
    text = ' '.join(re.sub('<[^>]+>', ' ', html.unescape(description or '')).split())
    india = bool(re.search(r'\b(india|bengaluru|bangalore|hyderabad|chennai|pune|mumbai|gurugram|gurgaon|noida|delhi|kolkata|ahmedabad|kochi|coimbatore)\b', place, re.I))
    internship = intern or bool(re.search(r'\bintern(ship)?s?\b', title, re.I))
    early = entry or bool(re.search(r'\b(junior|graduate|fresher|trainee|entry.level|new grad|apprentice)\b', title, re.I))
    tech = bool(re.search(r'\b(software|data|python|java|devops|cloud|backend|front.?end|full.?stack|developer|machine learning|artificial intelligence|AI|ML|SDE|SRE|analytics|platform engineer|security engineer|QA engineer)\b', title, re.I))
    cohort = bool(re.search(r'\b2027\b',title+' '+text))
    explicit = bool(re.search(
        r'\b(?:(?:class|batch)(?: of)?[: -]+2027|graduating in 2027|2027 passouts?|'
        r'batch eligible[: -]+2027|2027 (?:batch|graduates))\b',
        title+' '+text, re.I))
    contact = bool(re.search(r'(send (your )?(cv|resume)|to apply|hiring contact|apply (by|via) email).{0,70}[\w.-]+@[\w.-]+\.[a-z]+', text, re.I))
    result = Counter(rows=1, india_hint=india, remote_india_hint=india and remote,
                     internship=internship, early=early, tech=tech, india_tech=india and tech,
                     india_intern=india and internship, india_early=india and early,
                     india_junior_tech=india and tech and (internship or early),
                     description=bool(text), substantial=len(text)>=1000,
                     link=str(url).startswith('https://'), cohort_review=cohort, explicit_cue=explicit, contact_hint=contact)
    if stamp:
        try:
            date = datetime.fromisoformat(stamp)
            if date.tzinfo and date <= now:
                result.update(dated=1, today=date.astimezone(IST).date()==now.date(),
                              day=now-date<=timedelta(days=1), week=now-date<=timedelta(days=7))
        except (ValueError, TypeError):
            pass
    return result
