"""plan.py: run.json -> the list of parts for the job matrix. {"shots":[["name","G1","e",11],...],"chunk":2,"stills":false}"""
import json,os
d=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'run.json'))); L=[]
for n,g,s,to in d['shots']:
    if d.get('stills'): L.append(dict(id=n,g=g,s=s,args=f"--at {to*.2:.2f},{to*.55:.2f},{to*.95:.2f}",mp4=0)); continue
    k=0
    while k*d['chunk']<to-1e-6: a=k*d['chunk']; b=min(a+d['chunk'],to); L.append(dict(id=f"{n}-{k:02d}",g=g,s=s,args=f"--from {a} --to {b:g} --fps 30",mp4=1)); k+=1
print('parts='+json.dumps(L))
