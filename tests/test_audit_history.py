"""Integration tests against isolated Git histories; no third-party images."""
from pathlib import Path
import base64,json,subprocess,sys,tempfile
root=Path(__file__).resolve().parents[1]
audit=root/'tests/audit_history.py'
canonical=(root/'docs/favicon.svg').read_bytes().replace(b'\r\n',b'\n')
blob=subprocess.check_output(['git','-C',str(root),'show','HEAD:docs/favicon.svg'])
png=b'\x89PNG\r\n\x1a\n'+b'\0'*8+(1).to_bytes(4,'big')*2
cases=[('LF','docs/favicon.svg',canonical,True),('CRLF','docs/favicon.svg',canonical.replace(b'\n',b'\r\n'),True),('Git blob','docs/favicon.svg',blob,True),('modified','docs/favicon.svg',canonical.replace(b'#10243e',b'#10243f'),False),('unapproved SVG','docs/other.svg',canonical,False),('PNG','docs/image.png',png,False),('embedded','docs/index.html',b'data:image/png;base64,'+base64.b64encode(png),False),('unreachable','orphan.bin',png,False)]
for name,path,data,allowed in cases:
 with tempfile.TemporaryDirectory(prefix='azic-audit-') as directory:
  def git(*args,input=None):return subprocess.check_output(['git','-C',directory,*args],input=input,stderr=subprocess.DEVNULL)
  git('init');git('config','core.autocrlf','false')
  target=Path(directory)/path;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data)
  if name=='unreachable':
   git('hash-object','-w','--stdin',input=data)
   (Path(directory)/'README.md').write_text('fixture')
   git('add','README.md')
  else:git('add',path)
  git('-c','user.name=Audit Test','-c','user.email=audit@example.invalid','commit','-m','fixture')
  result=subprocess.run([sys.executable,str(audit),directory,'--all-objects','--strict'],capture_output=True,text=True)
  report=json.loads(result.stdout)
  assert (result.returncode==0)==allowed,(name,report,result.stderr)
  assert report['unexpected_count']==(0 if allowed else 1),(name,report)
  print('PASS',name)
print('TOTAL 8 audit checks passed')
