import importlib.util
import unittest
from pathlib import Path
spec=importlib.util.spec_from_file_location('kfind',Path(__file__).resolve().parents[1]/'tools/import-kfind-snapshot.py')
m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)

class KfindImportTest(unittest.TestCase):
    def row(self,reference='100g'):
        return {'식품코드':'D123','식품명':'현미밥','영양성분함량기준량':reference,'에너지(kcal)':'150','단백질(g)':'3','지방(g)':'-','탄수화물(g)':'30','데이터기준일자':'2026-11-24'}
    def test_grams_and_missing_are_preserved(self):
        r=m.normalize(self.row('200g'),'cooked','2026-11-30')
        self.assertEqual(r['serving_g'],200)
        self.assertEqual(r['kcal'],150)
        self.assertIsNone(r['fat'])
        self.assertEqual(r['source_updated_at'],'2026-11-24')
    def test_volume_is_not_silently_treated_as_mass(self):
        row=m.normalize(self.row('250ml'),'cooked','2026-11-30')
        self.assertIsNone(row['serving_g'])
        self.assertEqual(row['reference_amount'],250)
        self.assertEqual(row['reference_unit'],'ml')
        self.assertEqual(row['kcal'],150)
    def test_ambiguous_numbers_abort_import(self):
        for value in ['2abc','1~3','NaN','Infinity','<1']:
            with self.assertRaises(ValueError): m.number(value)
    def test_zero_is_not_missing(self):
        self.assertEqual(m.number('0'),0)
    def test_missing_date_is_not_today(self):
        r=self.row(); r.pop('데이터기준일자')
        self.assertIsNone(m.normalize(r,'cooked','2026-11-30')['source_updated_at'])

if __name__=='__main__': unittest.main()

