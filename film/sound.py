"""Original five-second score and foley. No samples or external recordings."""
import numpy as np
from pathlib import Path
from scipy.signal import butter, sosfilt
from scipy.io.wavfile import write
import os

rate=48000
rng=np.random.default_rng(1432)
time=np.arange(5*rate)/rate
score=np.zeros((len(time),2),dtype=np.float64)

def note(start,amp,pitch,decay,pan=.5,strings=False):
    t=np.maximum(0,time-start)
    freq=440*2**((pitch-69)/12)
    if strings:
        env=(1-np.exp(-t*3.5))*np.exp(-t/decay)
        signal=np.sin(2*np.pi*t*freq)+.15*np.sin(2*np.pi*t*freq*2.003)+.2*np.sin(2*np.pi*t*freq*.991)
    else:
        env=(1-np.exp(-310*t))*np.exp(-t/decay)
        signal=np.sin(2*np.pi*t*freq)+.36*np.exp(-2.85*t)*np.sin(2*np.pi*t*freq*2.005)+.11*np.exp(-7*t)*np.sin(2*np.pi*t*freq*4.347)
    score[:]+=signal[:,None]*amp*env[:,None]*np.sqrt([1-pan,pan])

def paper(start,dur,low,high,amp,pan):
    noise=sosfilt(butter(3,[low,high],btype='bandpass',fs=rate,output='sos'),rng.standard_normal(len(time)))
    t=np.clip((time-start)/dur,0,1)
    env=np.sin(np.pi*t)**2.2*(.88+.12*np.sin(117*t))
    score[:]+=noise[:,None]*env[:,None]*amp*np.sqrt([1-pan,pan])

# Soft felt chord and the note of the traveling light. A short harp figure
# syncs with the seven spires; the gate comes to rest on a suspended sixth.
for n in [38,45,54,57,64]:note(.01,.074,n,1.55,.42+(n%6)*.03,True)
for st,n,p in [(.105,74,.19),(.363,81,.39),(.594,85,.625),(.901,88,.69)]:note(st,.072,n,.53,p)
paper(.71,1.17,90,620,.135,.54)
for st,pan in [(1.37,.66),(1.67,.5),(1.955,.4),(2.201,.31)]:
    paper(st,.31,440,3890,.061,pan);paper(st+.122,.106,1020,5780,.04,pan)
    paper(st+.142,.065,95,640,.109,pan)
paper(1.9,1.174,310,1440,.145,.49)
for i,n in enumerate([57,62,66,69,74,78,81,85,90,93]):note(2.354+.077*i,.115-.004*i,n,1.05,.24+i*.055)
for n in [38,45,50,54,59,64]:note(2.633,.091,n,2.53,.415+(n%6)*.035,True)
for st,n,p in [(3.352,85,.615),(3.548,81,.651),(3.935,86,.49),(3.999,98,.5)]:note(st,.082,n,1.15,p)
# Discrete stereo room reflections. Fade out before the page becomes interactive.
wet=score.copy()
for i in range(27):
    delay=int(rate*(.058+.029*i+rng.uniform(-.007,.007)))
    wet[delay:]+=score[:-delay,::1 if i%2 else -1]*.196*np.exp(-i*.124)
wet*=np.clip((5-time)/.57,0,1)[:,None]**1.65
wet*=np.clip(time/.076,0,1)[:,None]
out=Path(os.environ.get('WORK','frames'))/'bells.wav'
write(str(out),rate,(wet/np.max(abs(wet))*17000).astype(np.int16));print(out)
