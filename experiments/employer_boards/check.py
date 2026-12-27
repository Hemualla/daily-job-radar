"""First public page only. Registry selection and modifications credited in docs/LICENSING.md."""
from collections import Counter
from experiments.probe import fetch, count

boards = {
    'greenhouse': ('https://boards-api.greenhouse.io/v1/boards/{}/jobs?content=true',
                   'pay2dc pippintitleindia cloudsek razorpaysoftwareprivatelimited doordashindia inmobi sigmoid gitlab'),
    'ashby': ('https://api.ashbyhq.com/posting-api/job-board/{}', 'sarvam aiprise Meraki-Labs ema bolna sardine'),
    'lever': ('https://api.lever.co/v0/postings/{}?mode=json', 'neuron7 Wayground acceldata'),
    'smart': ('https://api.smartrecruiters.com/v1/companies/{}/postings?limit=100',
              'BoschGroup freshworks NielsenIQ Eurofins experian'),
    'workable': ('https://apply.workable.com/api/v1/widget/accounts/{}?details=true', 'mercari-india rentokil-initial'),
}


def summarize(kind, page):
    jobs = page if kind == 'lever' else page['content' if kind == 'smart' else 'jobs']
    if not isinstance(jobs, list):
        raise ValueError('missing jobs')
    total = Counter(success=1)
    for j in jobs:
        place = j.get('location') or (j.get('categories') or {}).get('location') or ''
        if isinstance(place, dict):
            place = ' '.join(str(v) if str(v).lower() != 'in' else 'India' for v in place.values())
        total.update(count(j.get('title') or j.get('text') or j.get('name') or '', str(place),
                           j.get('content') or j.get('descriptionPlain') or j.get('descriptionHtml') or j.get('description'),
                           j.get('absolute_url') or j.get('applyUrl') or j.get('jobUrl') or j.get('hostedUrl') or j.get('url'),
                           j.get('first_published') or j.get('publishedAt') or j.get('releasedDate') or j.get('published_on')))
    return total


if __name__ == '__main__':
    for kind, (template, slugs) in boards.items():
        totals = Counter()
        for slug in slugs.split():
            print(kind, slug)
            page = fetch(template.format(slug))
            if page is None:
                totals.update(failed=1)
                break
            try:
                totals.update(summarize(kind, page))
            except (KeyError, TypeError, ValueError, AttributeError):
                totals.update(bad_schema=1)
                break
        print(totals)
