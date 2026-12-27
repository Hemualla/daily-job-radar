"""Run with python -m experiments.freehire.search after checking current terms."""
from collections import Counter
from urllib.parse import urlencode
from experiments.probe import fetch, count

queries = ('data engineering|machine learning|artificial intelligence|software engineering|'
           'backend|python developer|cloud computing|devops|data analytics|data science|'
           'graduate engineer trainee|software engineering intern|data engineering intern|AI ML intern').split('|')


def run():
    seen, totals = set(), Counter()
    for index, query in enumerate(queries):
        agent = index != 0
        endpoint = ('agent/' if agent else '') + 'jobs/search'
        params = dict(q=query, countries='IN', limit=25, sort='posted_at', order='desc')
        if agent:
            params.update(description_format='text')
        if index >= 11:
            params.update(employment_type='internship')
        print(endpoint, query)
        page = fetch('https://freehire.me/api/v1/'+endpoint+'?'+urlencode(params))
        if not isinstance(page, dict) or not isinstance(page.get('data'), list):
            totals.update(failed=1)
            if agent:
                break
            continue
        meta = page.get('meta', {})
        if meta.get('ignored_params') or meta.get('ignored_values'):
            totals.update(rejected_filter=1)
            break
        print('total, limit, offset', *(meta.get(k) for k in ('total','limit','offset')))
        for row in page['data']:
            totals.update(received=1)
            slug = row.get('public_slug')
            if not slug or slug in seen:
                totals.update(duplicate=int(bool(slug)), missing_id=int(not slug))
                continue
            seen.add(slug)
            info = row.get('enrichment') or {}
            place = row.get('location') or ''
            tagged = 'in' in [c.lower() for c in row.get('countries') or []]
            totals.update(company=bool(row.get('company')), salary=bool(info.get('salary_min') or info.get('salary_max')),
                          skills=bool(row.get('skills')), seniority=bool(info.get('seniority')),
                          closed=bool(row.get('closed_at')), missing_IN=not tagged,
                          internship_mismatch=index>=11 and info.get('employment_type')!='internship')
            for city in ('bengaluru','hyderabad','chennai','pune','mumbai','gurugram','noida'):
                totals[city] += city in place.lower().replace('bangalore','bengaluru').replace('gurgaon','gurugram')
            signals = count(row['title'], place+(' India' if tagged else ''), row.get('description'),
                                row.get('apply_url') or row.get('url'), row.get('posted_at'), row.get('work_mode')=='remote')
            # Some upstream adapters fall back to edit/creation dates.
            for key in ('dated','today','day','week'):
                signals['reported_'+key] = signals.pop(key, 0)
            totals.update(signals)
    print(totals)


if __name__ == '__main__':
    run()
