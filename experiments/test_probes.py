import unittest
from datetime import datetime
from experiments.probe import IST, count
from experiments.employer_boards.check import summarize, boards
from experiments.matching.bench import methods, queries, docs
from experiments.freehire import search
from unittest.mock import patch


class Checks(unittest.TestCase):
    def test_date(self):
        for stamp, expected in [('2020-01-01',0), ('2099-01-01T10:00:00Z',0), (datetime.now(IST).isoformat(),1)]:
            self.assertEqual(count('Intern','India','','',stamp)['today'],expected)

    def test_platforms(self):
        self.assertEqual(sum(len(x[1].split()) for x in boards.values()),34)
        for kind in boards:
            row = dict(title='Junior',location={'country':'IN'},updated_at=datetime.now(IST).isoformat())
            data = [row] if kind=='lever' else {'content' if kind=='smart' else 'jobs':[row]}
            totals = summarize(kind,data)
            self.assertEqual((totals['india_hint'], totals['dated']), (1,0))

    def test_ranking(self):
        for score in methods.values():
            self.assertTrue(all(score(q,d) >= -1 for q in queries for d in docs))

    @patch('builtins.print')
    @patch.object(search,'fetch')
    def test_search(self, fetch, output):
        row = dict(public_slug='x',title='Intern',countries=['in'],location='Bangalore')
        fetch.side_effect = [{'data':[row,row]}, {'data':[], 'meta':{'ignored_params':['countries']}}]
        search.run()
        stats = output.call_args.args[0]
        self.assertEqual((stats['duplicate'],stats['bengaluru'],stats['rejected_filter']), (1,1,1))

    def test_cohort_is_not_deadline(self):
        self.assertFalse(count('Intern','India','Apply by January 2027','',None)['explicit_cue'])
        self.assertTrue(count('Intern','India','Class of 2027','',None)['explicit_cue'])

    def test_workable(self):
        job = dict(shortcode='demo', title='Software Intern', city='Pune', published_on='2026-12-01',
                   application_url='https://example.org/demo')
        result = summarize('workable',dict(jobs=[job,job]))
        self.assertEqual([result[k] for k in ('rows','duplicate','calendar_only','dated','link','india_junior_tech')],
                         [1,1,1,0,1,1])

    def test_ashby_secondary(self):
        job = dict(id='i', title='Developer', secondaryLocations=[dict(location='India')])
        result = summarize('ashby',dict(jobs=[job,dict(job,isListed=False)]))
        self.assertEqual((result['unlisted'], result['india_tech']),(1,1))

    def test_country_evidence_independent(self):
        result = search.signals(dict(title='Intern', countries=['IN'], location='Remote',
                                     posted_at=datetime.now(IST).isoformat()))
        self.assertEqual((result['tagged'],result['india_hint'],result['reported_today'],result['today']),(1,0,1,0))

    def test_smart_partial(self):
        result = summarize('smart',dict(content=[dict(name='Analyst',id='demo')],totalFound=10))
        self.assertEqual((result['truncated'],result['link'],result['description']), (1,0,0))

    def test_capacity(self):
        from experiments.cloud_execution.capacity_1b import estimate
        for n in (50,100,250,500,1000,2500,5000):
            _,slices,seconds,sweeps,calls,_ = estimate(n)
            self.assertLessEqual(slices*sweeps,96)
            self.assertLessEqual(calls,16000)
            self.assertLessEqual(seconds*sweeps,3600)
            self.assertLessEqual(estimate(n,1)[3],sweeps)
