"""Normalize an official K-FIND XLSX to reviewable SQL batches (no credentials).
Usage: python tools/import-kfind-snapshot.py input.xlsx cooked 2026-11-30 output-dir
Preserve explicit mass/volume references; never infer density.
"""
import datetime
import hashlib
import json
import re
import sys
from pathlib import Path
import openpyxl

def number(value):
    text = str(value if value is not None else '').strip().replace(',', '')
    if not text or text.lower() in ('-', '—', 'n/a', 'null', '해당없음'):
        return None
    if not re.fullmatch(r'[+-]?(?:\d+(?:\.\d*)?|\.\d+)', text):
        raise ValueError('Unrecognized numeric value: ' + text)
    return float(text)

def normalize(row, kind, version):
    ref = re.fullmatch(r'\s*([\d,.]+)\s*(g|ml)\s*', str(row.get('영양성분함량기준량','')), re.I)
    if not ref:
        return None
    code, name = row.get('식품코드'), row.get('식품명')
    if not code or not name:
        raise ValueError('Missing food code/name')
    date = str(row.get('데이터기준일자') or '')[:10]
    if date:
        datetime.date.fromisoformat(date)
    maker = str(row.get('업체명') or row.get('제조사명') or '').strip()
    return dict(food_code=('R:' if kind=='raw' else '')+str(code), food_name=str(name),
        food_group=row.get('식품대분류명'), serving_g=number(ref[1]) if ref[2].lower()=='g' else None,
        reference_amount=number(ref[1]), reference_unit=ref[2].lower(),
        kcal=number(row.get('에너지(kcal)')), protein=number(row.get('단백질(g)')),
        fat=number(row.get('지방(g)')), carbs=number(row.get('탄수화물(g)')),
        food_kind=kind, food_origin=row.get('식품기원명'), manufacturer=None if maker in ('','해당없음','-') else maker,
        source_name='식약처 K-FIND · '+str(row.get('출처명') or '식품영양성분DB'),
        source_url='https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do',
        source_version=version, source_method=row.get('데이터생성방법명'), source_updated_at=date or None)

def main():
    filename,kind,version,out=sys.argv[1:]
    target=Path(out); target.mkdir(parents=True,exist_ok=True)
    sheet=openpyxl.load_workbook(filename,read_only=True,data_only=True).active
    values=iter(sheet.values); headers=next(values)
    required={'식품코드','식품명','영양성분함량기준량','에너지(kcal)','단백질(g)','지방(g)','탄수화물(g)'}
    if not required.issubset(headers): raise ValueError('Unexpected source schema')
    rows={}; skipped=0; total=0; duplicates=0
    for vals in values:
        total+=1; row=normalize(dict(zip(headers,vals)),kind,version)
        if row is None: skipped+=1; continue
        if row['food_code'] in rows:
            duplicates+=1
            if rows[row['food_code']]!=row: raise ValueError('Conflicting duplicate: '+row['food_code'])
        rows[row['food_code']]=row
    records=list(rows.values())
    fields='food_code text,food_name text,food_group text,serving_g numeric,reference_amount numeric,reference_unit text,kcal numeric,protein numeric,fat numeric,carbs numeric,food_kind text,food_origin text,manufacturer text,source_name text,source_url text,source_version text,source_method text,source_updated_at date'
    names=[x.split()[0] for x in fields.split(',')]
    # Positional values avoid repeating JSON keys in large public-data imports.
    def literal(v):
        return 'NULL' if v is None else str(v) if isinstance(v,(int,float)) else "'"+str(v).replace("'","''")+"'"
    size=2000
    for i in range(0,len(records),size):
        data=','.join('('+','.join(literal(r[n]) for n in names)+')' for r in records[i:i+size])
        sql=f"insert into public.food_nutrients ({','.join(names)}) values {data} on conflict(food_code) do update set "+','.join(f'{n}=excluded.{n}' for n in names if n!='food_code')+",updated_at=now();"
        (target/f'batch-{i//size:03}.sql').write_text(sql,encoding='utf-8')
    report=dict(source_file=Path(filename).name,sha256=hashlib.sha256(Path(filename).read_bytes()).hexdigest(),source_version=version,kind=kind,source_rows=total,import_rows=len(records),gram_rows=sum(r['reference_unit']=='g' for r in records),ml_rows=sum(r['reference_unit']=='ml' for r in records),skipped_unsupported_unit=skipped,duplicate_codes=duplicates,batches=(len(records)+size-1)//size)
    (target/'manifest.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps(report,ensure_ascii=False))
if __name__=='__main__': main()

