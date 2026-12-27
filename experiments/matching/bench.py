"""Synthetic ranking exercise. No external dependencies or user data."""
from collections import Counter
from math import log, sqrt
from statistics import median
from time import perf_counter
import tracemalloc

resumes = ['python sql airflow data pipeline', 'python pytorch nlp model',
           'java spring backend api', 'linux docker aws kubernetes']
jobs = ['graduate data engineer sql python airflow', 'nlp intern pytorch python',
        'junior java backend spring api', 'cloud trainee kubernetes docker linux',
        'senior data pipeline python sql airflow', 'senior python pytorch nlp model',
        'sales graduate', 'python api support', 'java intern', 'aws sales docker']
docs = [Counter(j.split()) for j in jobs]
queries = [Counter(r.split()) for r in resumes]
avg = sum(d.total() for d in docs)/len(docs)
df = Counter(t for d in docs for t in d)
idf = {t: log((len(docs)+1)/(df[t]+1))+1 for t in df}


def tfidf(v):
    return {t: n*idf.get(t,1) for t,n in v.items()}


def norm(v):
    return sqrt(sum(x*x for x in v.values())) or 1


def cosine(q,d):
    a,b = tfidf(q),tfidf(d)
    return sum(x*b.get(t,0) for t,x in a.items())/(norm(a)*norm(b))


def bm25(q,d):
    return sum(log((len(docs)+1)/(df[t]+.5))*d[t]*2.2 /
               (d[t]+1.2*(.25+.75*d.total()/avg)) for t in q)


def weighted(q,d):
    return sum(1 if t in ('python','java','aws') else 2 for t in q.keys() & d.keys())


methods = {'title rules':lambda q,d: int(bool(d.keys() & {'intern','graduate','trainee','junior'})),
           'keyword':lambda q,d: len(q.keys() & d.keys()), 'weighted':weighted,
           'tfidf cosine':cosine, 'bm25':bm25,
           'gated weighted':lambda q,d: -1 if 'senior' in d else weighted(q,d)}


if __name__ == '__main__':
    for name,score in methods.items():
        def run():
            return [max(range(len(docs)),key=lambda i:score(q,docs[i])) for q in queries]
        tracemalloc.start()
        top = run()
        peak = tracemalloc.get_traced_memory()[1]
        tracemalloc.stop()
        times = []
        for _ in range(7):
            start = perf_counter()
            for _ in range(100):
                run()
            times.append((perf_counter()-start)*1000/4)
        print(name, top, sum(i==j for i,j in enumerate(top)), 'peak bytes',peak,
              'ms/1000 pairs',round(median(times),3))
