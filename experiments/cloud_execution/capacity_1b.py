"""Scenario model only. Measured Python inputs are from the 34-board snapshot."""
from math import ceil, floor

MEAN_BYTES = 18_783_945 / 34
P95_SECONDS = 0.752
BATCH_SECONDS = ceil(2 * P95_SECONDS * 10) / 10


def estimate(n, width=3):
    calls = (11*n + 7)//8  # 1.25 pages/details x 1.10 retry allowance
    work = ceil(calls/width)*BATCH_SECONDS + n*0.5
    slices = ceil(work/140)
    seconds = work + 15*slices
    sweeps = min(24, floor(3600/seconds), 16000//calls, 96//slices)
    return calls, slices, round(seconds,1), sweeps, calls*sweeps, round(seconds*sweeps/60,1)


if __name__ == '__main__':
    for width in (3,1):
        print('width',width)
        for n in (20,34,50,100,250,500,1000,2500,5000):
            print(n, *estimate(n,width), round(n*MEAN_BYTES/1e6,1))
        for index in (1,3):
            print('max one slice' if index==1 else 'max one daily sweep',
                  max(n for n in range(1,5001) if (estimate(n,width)[1]==1 if index==1
                                                   else estimate(n,width)[3]>=1)))
