"""plan.py: run.json -> the list of parts for the job matrix.
{"stills":false,"chunk":40,"shots":[["name","G1","e",11,12.6],...]}: state time 0 to 11 is spread over 12.6 seconds of film (24 frames a second); chunk = frames a part."""
import json,os
d=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'run.json'))); L=[]
for n,g,s,to,sec in d['shots']:
    if d.get('stills'): L.append(dict(id=n,g=g,s=s,args=f"--at {to*.2:.2f},{to*.55:.2f},{to*.95:.2f}",mp4=0)); continue
    N=round(sec*24); f=N/to; c=d['chunk']; k=max(1,round(N/c)); e=[round(N*i/k) for i in range(k+1)]
    for i in range(k): L.append(dict(id=f"{n}-{i:02d}",g=g,s=s,args=f"--from {e[i]/f:.6f} --to {e[i+1]/f:.6f} --fps {f:.6f}",mp4=1))
print('parts='+json.dumps(L))
