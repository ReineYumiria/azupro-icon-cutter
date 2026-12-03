"""Run with Python 3 + Node 22+ and installed Chrome/Edge; no packages required."""
from pathlib import Path
import subprocess,json,zipfile,io,sys,struct,zlib
root=Path(__file__).resolve().parents[1]
run=subprocess.run(['node',str(root/'tests/browser-runner.cjs'),*sys.argv[1:]],capture_output=True,timeout=60)
if run.returncode: raise SystemExit(run.stderr.decode('utf-8',errors='replace'))
data=json.loads(run.stdout.decode('utf-8'))
if 'fatal' in data: raise SystemExit(data['fatal'])
def png_dimensions(raw):
 assert raw.startswith(b'\x89PNG\r\n\x1a\n')
 pos=8
 while pos<len(raw):
  size=struct.unpack('>I',raw[pos:pos+4])[0]
  kind=raw[pos+4:pos+8];payload=raw[pos+8:pos+8+size]
  assert len(payload)==size
  assert zlib.crc32(kind+payload)==struct.unpack('>I',raw[pos+8+size:pos+12+size])[0]
  pos+=12+size
 assert pos==len(raw)
 assert raw[12:16]==b'IHDR'
 return struct.unpack('>II',raw[16:24])
for result in data['results']: print(('PASS' if result['pass'] else 'FAIL')+' '+result['name']+' '+result.get('error',''))
with zipfile.ZipFile(io.BytesIO(bytes(data['zip']))) as z:
 assert z.testzip() is None
 assert z.namelist()==['Icon_Item_普通の金麦_Q1.png']
 assert z.read(z.namelist()[0]).startswith(b'\x89PNG\r\n\x1a\n')
 assert png_dimensions(z.read(z.namelist()[0]))==((109,100) if '--baseline' in sys.argv else (111,102))
print('PASS Python ZIP CRC / UTF-8 name / PNG extraction')
if '--baseline' not in sys.argv:
 for entry in data['individualPNGs']:
  assert png_dimensions(bytes(entry['bytes']))==(111,102),entry['name']
 print('PASS Python all 7 individual-save PNG dimensions / chunk CRCs')
 count=0
 for archive in data['outputZips']:
  with zipfile.ZipFile(io.BytesIO(bytes(archive['bytes']))) as z:
   assert z.testzip() is None
   assert len(z.namelist())==archive['count']
   for name in z.namelist():
    assert name.endswith('.png')
    assert png_dimensions(z.read(name))==(111,102),(archive['name'],name)
    count+=1
 print(f'PASS Python all {count} PNG dimensions / chunk CRCs in 7 save-handler ZIPs')
assert all(r['pass'] for r in data['results'])
print(f"TOTAL {len(data['results'])+(1 if '--baseline' in sys.argv else 3)} checks passed")
