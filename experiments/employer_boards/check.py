"""First public page only. Registry selection and modifications credited in docs/LICENSING.md."""
from collections import Counter
from experiments.probe import fetch, count

boards = {
    'greenhouse': ('https://boards-api.greenhouse.io/v1/boards/{}/jobs?content=true',
                   'pay2dc pippintitleindia cloudsek razorpaysoftwareprivatelimited doordashindia inmobi sigmoid gitlab enterpret singlestore karya formaaiinc3 gleanwork addepar1'),
    'ashby': ('https://api.ashbyhq.com/posting-api/job-board/{}', 'sarvam aiprise Meraki-Labs ema bolna sardine granica rearc oscilar bidgely-inc'),
    'lever': ('https://api.lever.co/v0/postings/{}?mode=json', 'neuron7 Wayground acceldata'),
    'smart': ('https://api.smartrecruiters.com/v1/companies/{}/postings?limit=100',
              'BoschGroup freshworks NielsenIQ Eurofins experian'),
    'workable': ('https://apply.workable.com/api/v1/widget/accounts/{}?details=true', 'mercari-india rentokil-initial'),
}


def summarize(kind, page, index=None):
    jobs = page if kind == 'lever' else page['content' if kind == 'smart' else 'jobs']
    if not isinstance(jobs, list):
        raise ValueError('missing jobs')
    total = Counter(success=1)
    seen = set()
    for j in jobs:
        if j.get('isListed') is False:
            total.update(unlisted=1)
            continue
        identity = j.get('id') or j.get('shortcode')
        if identity and identity in seen:
            total.update(duplicate=1)
            continue
        if identity:
            seen.add(identity)
        place = j.get('location') or (j.get('categories') or {}).get('location') or ''
        loc = place if isinstance(place, dict) else {}
        country = (loc.get('country') or j.get('country') or '').lower()
        places = [loc.get('name') or loc.get('city') if loc else place,
                  j.get('city'), 'India' if country=='in' else country]
        places.extend(x.get('location') for x in j.get('secondaryLocations') or [])
        title = j.get('title') or j.get('text') or j.get('name') or ''
        desc = j.get('content') or j.get('descriptionPlain') or j.get('descriptionHtml') or j.get('description')
        if kind == 'lever':
            desc = ' '.join([desc or '', j.get('additionalPlain') or '']+
                            [x.get('content') or '' for x in j.get('lists') or []])
        link = j.get('applyUrl') or j.get('application_url') or j.get('absolute_url') or j.get('jobUrl') or j.get('hostedUrl') or j.get('url')
        stamp = j.get('first_published') or j.get('publishedAt') or j.get('releasedDate') or j.get('published_on')
        employment = j.get('employmentType') or j.get('employment_type') or (j.get('typeOfEmployment') or {}).get('label')
        result = count(title,' '.join(filter(None,places)),desc,link,stamp,
                       intern=str(employment).lower() in ('intern','internship'))
        if stamp and kind=='workable' and len(stamp)==10:
            total.update(calendar_only=1)
        if index is not None and identity:
            index[str(identity)] = (stamp,result)
        total.update(result)
    if kind == 'smart':
        total.update(truncated=int(page.get('totalFound',0)>len(jobs)))
    return total


def compare(slug, kind, direct):
    from experiments.freehire.search import request_page, signals
    from datetime import datetime
    params = dict(company_slug=slug, countries='IN', source=kind, limit=100)
    print('paired', slug)
    page = request_page(params)
    if not page or page['meta'].get('ignored_params') or page['meta'].get('ignored_values'):
        print('incomplete filter')
        return
    meta = page['meta']
    other = {}
    for row in page['data']:
        prefix, _, identity = row['external_id'].partition(':')
        if prefix != slug or row['source'] != kind or row['company_slug'] != slug or 'in' not in row['countries']:
            print('scope mismatch')
            return
        other[identity] = (row.get('posted_at'),signals(row))
    print('free IDs present outside local geography',sum(k in direct and not direct[k][1]['india_hint'] for k in other))
    direct = {k:v for k,v in direct.items() if v[1]['india_hint']}
    both = direct.keys() & other.keys()
    dates = Counter()
    for key in both:
        first, report = direct[key][0], other[key][0]
        if first and report:
            delta = abs((datetime.fromisoformat(first)-datetime.fromisoformat(report)).total_seconds())
            dates.update(comparable=1, equal=delta==0, within_second=delta<1)
    print('paired counts direct free both total',len(direct),len(other),len(both),meta['total'],dict(dates))
    for side, data, field in [('direct',direct,'week'),('free',other,'reported_week')]:
        recent = {k for k,v in data.items() if v[1][field]}
        print(side, 'week sharedIDs',len(recent),len(recent & both),
              'description juniorTech',*(sum(v[1][k] for v in data.values()) for k in ('description','india_junior_tech')))


if __name__ == '__main__':
    import sys
    pairs = {}
    for kind, (template, slugs) in boards.items():
        totals = Counter()
        for slug in slugs.split():
            print(kind, slug)
            try:
                page = fetch(template.format(slug))
            except Restricted:
                totals.update(failed=1)
                break
            if page is None:
                totals.update(failed=1)
                continue
            try:
                index = {}
                stats = summarize(kind, page, index)
                print('jobs IN techIN juniorTechIN',*(stats[k] for k in ('rows','india_hint','india_tech','india_junior_tech')))
                totals.update(stats)
                if slug in ('gitlab','inmobi','cloudsek','sarvam'):
                    pairs[slug] = (kind,index)
            except (KeyError, TypeError, ValueError, AttributeError):
                totals.update(bad_schema=1)
        print(kind, totals)
    if '--compare' in sys.argv:
        for slug,(kind,index) in pairs.items():
            try:
                compare(slug,kind,index)
            except Restricted:
                break
