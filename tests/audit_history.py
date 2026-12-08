"""Read-only Git image audit. --strict fails on any image candidate; --all-objects also scans unreachable blobs."""
import argparse,base64,hashlib,json,re,struct,subprocess
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('repository',nargs='?',default=str(Path(__file__).resolve().parents[1]))
p.add_argument('--strict',action='store_true')
p.add_argument('--all-objects',action='store_true')
a=p.parse_args()
def git(*args):return subprocess.check_output(['git','-C',a.repository,*args])
commits=git('rev-list','--all','--reflog').decode().splitlines()
blobs={}
for commit in commits:
 for entry in git('ls-tree','-rz','-r',commit).split(b'\0'):
  if not entry:continue
  meta,name=entry.split(b'\t',1);mode,kind,oid=meta.decode().split()
  if kind!='blob':continue
  item=blobs.setdefault(oid,{'paths':set(),'commits':set()})
  item['paths'].add(name.decode('utf-8'));item['commits'].add(commit)
if a.all_objects:
 for line in git('cat-file','--batch-all-objects','--batch-check=%(objectname) %(objecttype)').decode().splitlines():
  oid,kind=line.split()
  if kind=='blob':blobs.setdefault(oid,{'paths':set(),'commits':set()})
candidates=[]
for oid,info in blobs.items():
 raw=git('cat-file','blob',oid);reasons=[];images=[]
 if raw.startswith(b'\x89PNG\r\n\x1a\n'):
  images.append({'sha256':hashlib.sha256(raw).hexdigest(),'bytes':len(raw),'png_size':struct.unpack('>II',raw[16:24])})
 if any(Path(name).suffix.lower() in {'.png','.jpg','.jpeg','.gif','.webp','.bmp','.avif','.ico','.svg','.pdf','.zip'} for name in info['paths']):reasons.append('image or container file extension')
 if raw.startswith((b'\x89PNG',b'\xff\xd8\xff',b'GIF87a',b'GIF89a',b'RIFF',b'BM',b'%PDF',b'PK\x03\x04')):reasons.append('image or container binary signature')
 if re.search(rb'<svg(?:\s|>)',raw,re.I):reasons.append('inline SVG candidate')
 for match in re.finditer(rb'data:image/[a-z0-9.+-]+;base64,([a-z0-9+/=]+)',raw,re.I):
  reasons.append('embedded base64 image')
  image=base64.b64decode(match[1]);record={'sha256':hashlib.sha256(image).hexdigest(),'bytes':len(image)}
  if image.startswith(b'\x89PNG\r\n\x1a\n'):record['png_size']=struct.unpack('>II',image[16:24])
  images.append(record)
 if reasons:
  candidates.append({'blob':oid,'paths':sorted(info['paths']),'commits':sorted(info['commits']),'reasons':sorted(set(reasons)),'images':images})
# Normalize CRLF only. All other bytes and the sole approved path must match.
original_favicon_sha256='bc7076f695de89b1e9f87f2a6c254a70c62458292750873850b05c352ec3b9fa'
allowed=[]
for candidate in candidates:
 raw=git('cat-file','blob',candidate['blob'])
 if hashlib.sha256(raw.replace(b'\r\n',b'\n')).hexdigest()==original_favicon_sha256 and set(candidate['paths']) == {'docs/favicon.svg'}:
  allowed.append(candidate)
unexpected=[candidate for candidate in candidates if candidate not in allowed]
print(json.dumps({'commit_count':len(commits),'blob_count':len(blobs),'all_objects':a.all_objects,'candidates':candidates,'allowed_original_assets':allowed,'unexpected_count':len(unexpected)},ensure_ascii=False,indent=2))
if a.strict and unexpected:raise SystemExit(1)
