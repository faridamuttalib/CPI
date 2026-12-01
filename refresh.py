"""Fetch and validate DOSM data before replacing published files."""
import csv, gzip, hashlib, io, json, math, os, pathlib, shutil, subprocess, sys, tempfile, time, urllib.request, zipfile
from datetime import datetime, timezone
from html.parser import HTMLParser
ROOT=pathlib.Path(__file__).resolve().parent
FOLDER='1WI1UGcwgFKXJdqe08WI5sQTxRSI-ok33'
ANNUAL='cpi_2d_annual_inflation.csv'
class FolderParser(HTMLParser):
    def __init__(self):
        super().__init__(); self.files={}
    def handle_starttag(self,tag,attrs):
        a=dict(attrs); title=a.get('data-tooltip',''); ident=a.get('data-id')
        if ident and title.startswith('DATABASE PURATA HARGA'):
            for suffix,kind in [(' Microsoft Excel','xlsx'),(' Google Sheets','sheet')]:
                if title.endswith(suffix):self.files[ident]={'id':ident,'name':title[:-len(suffix)],'kind':kind}
def fetch(url):
    for attempt in range(3):
        try:
            req=urllib.request.Request(url,headers={'User-Agent':'Malaysia-CPI-Dashboard/1.0'})
            with urllib.request.urlopen(req,timeout=120) as r:return r.read()
        except Exception:
            if attempt==2:raise
            time.sleep(2**attempt)
def validate_csv(raw,required):
    rows=list(csv.DictReader(io.StringIO(raw.decode('utf-8-sig'))))
    if not rows or not required.issubset(rows[0]):raise ValueError('Unexpected DOSM CSV schema')
    return rows
def main():
    parser=FolderParser();parser.feed(fetch('https://drive.google.com/drive/folders/'+FOLDER).decode('utf-8'))
    if len(parser.files)<4:raise ValueError('Drive listing incomplete; existing dashboard preserved')
    with tempfile.TemporaryDirectory(prefix='cpi-refresh-') as temp:
        stage=pathlib.Path(temp);(stage/'dist').mkdir();inputs=stage/'inputs';inputs.mkdir()
        for n in ['prepare.py','price_series.py','build_national.py','national-reference.json']:shutil.copy2(ROOT/n,stage/n)
        source_files=[]
        for entry in sorted(parser.files.values(),key=lambda e:e['name']):
            ident=entry['id']
            url=('https://docs.google.com/spreadsheets/d/'+ident+'/export?format=xlsx' if entry['kind']=='sheet' else 'https://drive.usercontent.google.com/download?id='+ident+'&export=download')
            raw=fetch(url)
            if not zipfile.is_zipfile(io.BytesIO(raw)):raise ValueError('Not an Excel workbook: '+entry['name'])
            name=pathlib.Path(entry['name']).name
            if not name.lower().endswith('.xlsx'):name+='.xlsx'
            (inputs/name).write_bytes(raw);source_files.append(dict(entry,sha256=hashlib.sha256(raw).hexdigest()));print('Downloaded:',name)
        for name,url,required in [
            ('cpi.csv','https://storage.dosm.gov.my/cpi/cpi_2d_state.csv',{'state','date','division','index'}),
            ('cpi_national.csv','https://storage.dosm.gov.my/cpi/cpi_2d.csv',{'date','division','index'}),
            ('cpi_3d.csv','https://storage.dosm.gov.my/cpi/cpi_3d.csv',{'date','group','index'}),
            ('cpi_5d.csv','https://storage.dosm.gov.my/cpi/cpi_5d.csv',{'date','subclass','index'}),
            (ANNUAL,'https://storage.dosm.gov.my/cpi/'+ANNUAL,{'date','division','inflation'}),
            ('divisions.csv','https://storage.dosm.gov.my/dictionaries/mcoicop.csv',{'digits','division','desc_en'})]:
            raw=fetch(url);validate_csv(raw,required);(stage/'dist'/name).write_bytes(raw)
        annual=list(csv.DictReader((stage/'dist'/ANNUAL).open(encoding='utf-8-sig')))
        keys={(r['date'],r['division']) for r in annual}
        if len(keys)!=len(annual) or any(not math.isfinite(float(r['inflation'])) for r in annual):raise ValueError('Invalid or duplicate annual inflation')
        latest=max(int(r['date'][:4]) for r in annual if r['division']=='overall')
        if latest<2025:raise ValueError('Annual inflation is stale')
        for year in range(2011,latest+1):
            if any((str(year)+'-01-01',code) not in keys for code in ['overall']+[f'{i:02}' for i in range(1,14)]):raise ValueError('Annual inflation coverage incomplete: '+str(year))
        if (ROOT/'dist'/ANNUAL).exists():
            old=csv.DictReader((ROOT/'dist'/ANNUAL).open(encoding='utf-8-sig'))
            if not {(r['date'],r['division']) for r in old}.issubset(keys):raise ValueError('Annual inflation history disappeared')
        subprocess.run([sys.executable,str(stage/'prepare.py')],env=dict(os.environ,PRICE_INPUT_DIR=str(inputs)),check=True)
        subprocess.run([sys.executable,str(stage/'build_national.py')],check=True)
        cpi=json.loads((stage/'dist/cpi.json').read_text());prices=json.loads((stage/'dist/prices.json').read_text())
        for name,new in [('cpi.json',cpi),('prices.json',prices)]:
            if not any(r[0]=='Malaysia' for r in new['rows']):raise ValueError('Malaysia missing: '+name)
            old_path=ROOT/'dist'/name;old_gzip=old_path.with_suffix(old_path.suffix+'.gz')
            key=lambda r:tuple(r[:3] if name=='cpi.json' else r[:4])
            new_keys={key(r) for r in new['rows']}
            if len(new_keys)!=len(new['rows']):raise ValueError('Duplicate observations: '+name)
            if old_path.exists() or old_gzip.exists():
                old=json.loads(old_path.read_text(encoding='utf8') if old_path.exists() else gzip.decompress(old_gzip.read_bytes()).decode('utf8'))
                if not {key(r) for r in old['rows']}.issubset(new_keys):raise ValueError(name+': historical observations disappeared')
        previous_path=ROOT/'dist/update-status.json';previous=json.loads(previous_path.read_text()) if previous_path.exists() else {}
        (stage/'dist/prices.json.gz').write_bytes(gzip.compress((stage/'dist/prices.json').read_bytes(),mtime=0))
        changed=any(not (ROOT/'dist'/n).exists() or (ROOT/'dist'/n).read_bytes()!=(stage/'dist'/n).read_bytes() for n in ['cpi.json','prices.json.gz','divisions.csv','national-data.json',ANNUAL])
        status={'last_successful_refresh':datetime.now(timezone.utc).isoformat() if changed or not previous else previous['last_successful_refresh'],'cpi_latest':max(r[1] for r in cpi['rows']),'prices_latest':max(r[1] for r in prices['rows']),'annual_inflation_latest':latest,'drive_folder':'https://drive.google.com/drive/folders/'+FOLDER,'files':source_files}
        for name in ['cpi.csv','cpi_national.csv','cpi_3d.csv','cpi_5d.csv',ANNUAL,'divisions.csv','cpi.json','prices.json','prices.json.gz','national-data.json']:
            dest=ROOT/'dist'/name;temporary=dest.with_suffix(dest.suffix+'.tmp');shutil.copy2(stage/'dist'/name,temporary);os.replace(temporary,dest)
        if changed or not previous:previous_path.write_text(json.dumps(status,ensure_ascii=False,indent=2)+chr(10),encoding='utf8')
        print('Refresh complete:',status['cpi_latest'],status['prices_latest'],'annual inflation:',latest)
if __name__=='__main__':main()
