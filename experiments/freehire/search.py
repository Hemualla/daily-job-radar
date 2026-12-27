"""Run with python -m experiments.freehire.search after checking current terms."""
from collections import Counter
from urllib.parse import urlencode
from experiments.probe import fetch, count, Restricted

queries = ('data engineering|machine learning|artificial intelligence|software engineering|'
           'backend development|python developer|cloud computing|devops|data analytics|data science|'
           'graduate engineer trainee|software engineering intern|data engineering intern|machine learning intern').split('|')


def request_page(params, agent=True):
    endpoint = ('agent/' if agent else '') + 'jobs/search'
    if agent:
        params = dict(params, description_format='text')
    return fetch('https://freehire.me/api/v1/'+endpoint+'?'+urlencode(params))


def signals(row):
    info = row.get('enrichment') or {}
    place = row.get('location') or ''
    tagged = 'in' in [c.lower() for c in row.get('countries') or []]
    result = count(row['title'], place, row.get('description'), row.get('apply_url') or row.get('url'),
                   row.get('posted_at'), row.get('work_mode')=='remote',
                   intern='internship' in (row.get('employment_type'),info.get('employment_type')),
                   entry=info.get('seniority') in ('entry','junior'))
    result.update(tagged=tagged, closed=bool(row.get('closed_at')), india_tech_flag=tagged and bool(row.get('is_tech')))
    result.update(junior_tech_cohort=result['india_junior_tech'] and result['explicit_cue'],
                  junior_tech_contact=result['india_junior_tech'] and result['contact_hint'],
                  junior_tech_senior=result['india_junior_tech'] and info.get('seniority') in ('senior','lead','staff','principal'),
                  junior_tech_intern=result['india_junior_tech'] and result['internship'])
    location = place.lower().replace('bangalore','bengaluru').replace('gurgaon','gurugram')
    for city in ('bengaluru','hyderabad','chennai','pune','mumbai','gurugram','noida'):
        result[city] = city in location
    for key in ('dated','today','day','week'):
        result['reported_'+key] = result.pop(key, 0)
    return result


def run(full=False):
    seen, totals = set(), Counter()
    for index, query in enumerate(queries):
        agent = full or index != 0
        params = dict(q=query, countries='IN', limit=50, sort='posted_at', order='desc')
        if index >= 11:
            params.update(employment_type='internship')
        previous = set()
        for offset in ([0,50] if index in (0,1) else [0]):
            print(query, offset)
            try:
                page = request_page(dict(params, offset=offset),agent)
            except Restricted:
                totals.update(failed=1)
                print(totals)
                return
            if not isinstance(page, dict) or not isinstance(page.get('data'), list):
                totals.update(failed=1)
                break
            meta = page.get('meta', {})
            if meta.get('ignored_params') or meta.get('ignored_values'):
                totals.update(rejected_filter=1)
                print(totals)
                return
            page_ids = {r.get('public_slug') for r in page['data']}
            print('total limit offset rows repeat', *(meta.get(k) for k in ('total','limit','offset')),
                  len(page['data']),len(previous & page_ids))
            previous = page_ids
            group = Counter()
            for row in page['data']:
                slug = row.get('public_slug')
                info = row.get('enrichment') or {}
                totals.update(received=1, missing_IN='in' not in [c.lower() for c in row.get('countries') or []],
                              internship_mismatch=index>=11 and 'internship' not in
                              (row.get('employment_type'),info.get('employment_type')))
                if not slug or slug in seen:
                    totals.update(duplicate=int(bool(slug)), missing_id=int(not slug))
                    continue
                seen.add(slug)
                result = signals(row)
                group.update(result)
                totals.update(result)
            print('new junior_tech cohort contacts', *(group[k] for k in ('rows','india_junior_tech','cohort_review','contact_hint')))
            if len(page['data']) < params['limit']:
                break
    print(totals)


if __name__ == '__main__':
    import sys
    run(full="--full" in sys.argv)
