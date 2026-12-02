"""Regression tests for structured acquisition-level extraction."""
import unittest
from lxml import html
from enrich_details import parse_levels

class LevelParsingTests(unittest.TestCase):
    def test_description_number_is_separate_from_level(self):
        doc=html.fromstring('<div class="dqm4-ability-list"><ol><li><div class="_head"><a>秘めたるチカラ</a><span class="_small">Sサイズ</span><span class="_level">Lv40</span></div><div>3ターンごとに能力上昇</div></li></ol></div>')
        self.assertEqual(parse_levels(doc),{('秘めたるチカラ','Sサイズ'):40})

    def test_sizes_remain_distinct(self):
        rows=''.join(f'<li><div class="_head"><a>テスト特性</a><span class="{kind}">{size}</span><span class="_level">Lv{level}</span></div></li>' for kind,size,level in [('_small','Sサイズ',20),('_large','L追加',60)])
        self.assertEqual(parse_levels(html.fromstring('<div class="dqm4-ability-list"><ol>'+rows+'</ol></div>')),{('テスト特性','Sサイズ'):20,('テスト特性','L追加'):60})

    def test_unlinked_trait_name(self):
        doc=html.fromstring('<div class="dqm4-ability-list"><li><div class="_head">メタルボディ<div class="_float-right"><span class="_small">Sサイズ</span><span class="_level">Lv1</span></div></div></li></div>')
        self.assertEqual(parse_levels(doc),{('メタルボディ','Sサイズ'):1})

    def test_missing_level_is_not_inferred(self):
        self.assertEqual(parse_levels(html.fromstring('<div class="dqm4-ability-list"><li><div class="_head"><a>未確認</a></div></li></div>')),{})

if __name__=='__main__': unittest.main()
