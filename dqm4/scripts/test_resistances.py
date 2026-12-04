import unittest
from lxml import html
from enrich_details import parse_resistances,RESISTANCE_NAMES

def table(values):
    return '<div class="dqm4-week-and-resist">'+''.join('<div><span>分類<div>'+str(value)+'</div></span>'+''.join('<div class="_att">'+name+'</div>' for name,v in values.items() if v==value)+'</div>' for value in sorted(set(values.values())))+'</div>'

class ResistanceTests(unittest.TestCase):
    def test_separate_sizes_and_negative_values(self):
        s={n:0 for n in RESISTANCE_NAMES};s.update({'火':-25,'眠り':-75,'光':100})
        l={**s,'眠り':-25,'混乱':50}
        self.assertEqual(parse_resistances(html.fromstring('<main>'+table(s)+table(l)+'</main>')),{'S':s,'L':l})
    def test_incomplete_is_rejected(self):
        with self.assertRaises(ValueError):parse_resistances(html.fromstring('<main>'+table({'火':0})*2+'</main>'))
    def test_missing_size_is_rejected(self):
        with self.assertRaises(ValueError):parse_resistances(html.fromstring(table({n:0 for n in RESISTANCE_NAMES})))
    def test_absent_is_unknown(self):
        self.assertEqual(parse_resistances(html.fromstring('<main>未公開</main>')),{})
if __name__=='__main__':unittest.main()
