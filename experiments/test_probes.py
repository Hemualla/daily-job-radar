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
        self.assertEqual(sum(len(x[1].split()) for x in boards.values()),24)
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
