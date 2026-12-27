"""Count registry metadata without running upstream scripts. Run at project root."""
import collections
import json
import pathlib
import re
import sys

source = pathlib.Path("Code.gs").read_text()
starter = set()
for field, ats in [('gh', 'greenhouse'), ('ash', 'ashby')]:
    block = source.split('  '+field+':[', 1)[1].split('\n  ]', 1)[0]
    starter.update((ats, slug) for slug in re.findall(r",'([^']+)'\]", block))
for host, ats in [('jobs.lever.co', 'lever'), ('careers.smartrecruiters.com', 'smartrecruiters')]:
    starter.update((ats, slug) for slug in re.findall(re.escape('https://'+host+'/')+r"([\w.-]+)'", source))
assert len(starter) == 42
rows = [json.loads(line) for file in pathlib.Path(sys.argv[1]).glob('employers/boards/*/*.ndjson')
        for line in file.read_text().splitlines() if line.strip()]
assert rows
names = lambda items: {' '.join(r['name'].casefold().split()) for r in items}
compatible = [r for r in rows if r['ats'] in dict(starter) and r.get('region','us') == 'us'
              and re.fullmatch(r'[\w.-]+', r['board'], re.ASCII)]
overlap = [r for r in compatible if (r['ats'], r['board']) in starter]
print(collections.Counter(r['ats'] for r in rows))
print('rows, unique URLs, names, country metadata, IN, .in websites',
      len(rows), len({r['careers_url'] for r in rows}), len(names(rows)),
      sum(bool(r.get('countries')) for r in rows), sum('IN' in r.get('countries',[]) for r in rows),
      sum(r.get('website','').endswith('.in') for r in rows))
print('compatible, overlap, extra boards, extra names vs overlap',
      len(compatible),len(overlap),len(compatible)-len(overlap),len(names(compatible)-names(overlap)))
print('matched', sorted(r['board'] for r in overlap))
