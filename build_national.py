"""Build refreshable national chart data, preserving the original reference weights."""
import csv,json,pathlib
ROOT=pathlib.Path(__file__).resolve().parent
def build(root=ROOT):
    refs=json.loads((root/'national-reference.json').read_text(encoding='utf8'))
    labels={}
    with open(root/'dist/divisions.csv',encoding='utf-8-sig') as f:
        for r in csv.DictReader(f):
            field={'2':'division','3':'group','5':'subclass'}.get(r['digits'])
            if field:labels[(r['digits'],r[field])]=r['desc_bm']
    groups={}; dates_by_level={}
    for level,name,codefield in [('2','cpi_national.csv','division'),('3','cpi_3d.csv','group'),('5','cpi_5d.csv','subclass')]:
        rows={};dates=set()
        with open(root/'dist'/name,encoding='utf-8-sig') as f:
            for r in csv.DictReader(f):
                if r['date']<'2010-01-01' or not r['index']:continue
                code=r[codefield]; date=r['date'][:7];dates.add(date)
                ref=refs.get(level+':'+code,{})
                legacy='9' if code=='overall' else str(int(code)) if level=='2' else code
                obj=rows.setdefault(code,{'code':legacy,'source_code':code,'item':labels.get((level,code),ref.get('item',code)), 'weight':100 if code=='overall' else ref.get('weight'),'values':{}})
                if date in obj['values']:raise ValueError('Duplicate national observation '+code+' '+date)
                obj['values'][date]=float(r['index'])
        if not rows:raise ValueError('National CPI level empty: '+level)
        groups[level]=list(rows.values());dates_by_level[level]=sorted(dates)
    latest={k:v[-1] for k,v in dates_by_level.items()}
    if len(set(latest.values()))!=1:raise ValueError('National CPI release dates do not match: '+str(latest))
    output={'rows':groups['2']+groups['3']+groups['5'],'rows3d':groups['3'],'rows5d':groups['5'],'dates':dates_by_level['2'],'latest':latest,'reference_weight_note':'Weights retained from the original CPI dashboard; fixed reference weights, not automatically updated. Weighted YoY contributions are approximate.'}
    (root/'dist/national-data.json').write_text(json.dumps(output,ensure_ascii=False,separators=(',',':')),encoding='utf8')
    return output
if __name__=='__main__':
    d=build();print('National data:',d['latest'],'groups',len(d['rows3d']),'subclasses',len(d['rows5d']))
