import unittest
from enrich_skill_contents import parse_skill,apply_contents

def page(rows):
    return '<h2>テストで覚えられる特技・効果</h2><ol>'+''.join('<li><div class="_head"><a href="https://gamewith.jp/monsters4/1">'+name+'</a><img alt="補助"><div class="_float-right">消費MP：6</div></div><div class="_body"><b>必要SP：'+str(sp)+'</b><hr>'+desc+'</div></li>' for name,sp,desc in rows)+'</ol>'
class ContentsTests(unittest.TestCase):
    def test_sp_does_not_absorb_description_digits(self):
        rows=parse_skill(page([('バイキルト',70,'2〜5ターンの間、攻撃力を上げる。'),('スカラ',85,'守備力を上げる。')]),'テスト','https://gamewith.jp/monsters4/1')
        self.assertEqual(rows[0]['points'],70);self.assertEqual(rows[0]['mp'],6);self.assertTrue(rows[0]['description'].startswith('2〜5'))
    def test_wrong_page_rejected(self):
        with self.assertRaises(ValueError):parse_skill(page([('メラ',3,'効果。')]),'別名','https://gamewith.jp/monsters4/1')
    def test_unordered_rejected(self):
        with self.assertRaises(ValueError):parse_skill(page([('A',30,'効果。'),('B',10,'効果。')]),'テスト','https://gamewith.jp/monsters4/1')
    def test_unlinked_passive(self):
        text='<h2>テストで覚えられる特技・効果</h2><ol><li><div class="_head"><img alt="特性">最大MP+4<div class="_float-right"></div></div><div class="_body"><b>必要SP：30</b><hr>最大MPが4上がる。</div></li></ol>'
        row=parse_skill(text,'テスト','https://gamewith.jp/monsters4/1')[0]
        self.assertEqual(row['name'],'最大MP+4');self.assertEqual(row['type'],'trait')
    def test_overlay_preserves_evolution_routes(self):
        original={'game':'DQM4','skills':[{'name':'テスト','abilities':[],'evolvesTo':[{'result':'上位'}]}]}
        result=apply_contents(original,{'game':'DQM4','checkedAt':'2026-12-05','skills':{'テスト':{'abilities':[{'name':'技','points':10}],'contentCheckedAt':'2026-12-05'}}})
        self.assertEqual(result['skills'][0]['evolvesTo'][0]['result'],'上位');self.assertEqual(result['skills'][0]['maxPoints'],10)
if __name__=='__main__':unittest.main()
