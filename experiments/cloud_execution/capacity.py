"""Scenario, not telemetry. Each time slice starts a fresh invocation."""
from math import ceil, floor
for seconds in (1.5,4):
    for n in (50,100,250,500,1000,2500,5000):
        calls = ceil(n*1.25*1.1)
        work = ceil(calls/3)*seconds + n*.3
        slices = ceil(work/140)
        runtime = work + 15*slices
        print(seconds,n,calls,slices,runtime,min(24,floor(16000/calls),floor(3600/runtime),floor(96/slices)))
