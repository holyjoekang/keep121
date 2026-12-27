"""Deterministic regression checks for the five-year benchmark."""
import unittest
from unittest.mock import patch
import base64
import struct
from update import adjusted
from benchmark import parse_chart
from benchmark import (OUT, MARKET, PANEL, FUNDS, date, timedelta, json, validate,
                       snapshot, drawdown, signals, indicators, run, COST, RULES, performance, anchors, select_rule)


class BenchmarkTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        end = date(2026, 12, 25)
        cls.days = sorted(end-timedelta(days=i) for i in range(4050) if (end-timedelta(days=i)).weekday() < 5)
        cls.quotes = {sym:{d: 100*(1+.0001*(n+1))**i*(1+.001*(i%3)*(n+1))
                          for i,d in enumerate(cls.days)} for n,sym in enumerate(PANEL)}
        cls.series = {s:list(v.values()) for s,v in cls.quotes.items()}

    def test_future_data(self):
        t = len(self.days)-10
        a = indicators(self.days, self.series, t)
        b = indicators(self.days[:t+1], {k:v[:t+1] for k,v in self.series.items()}, t)
        self.assertEqual(a, b)
        self.assertEqual(signals([dict(r, eligible=False) for r in a])['combined'], MARKET)
        self.assertAlmostEqual(drawdown([100,120,90,110]), -.25)

    def test_missing_and_stale(self):
        broken = {**self.quotes, FUNDS[0]:dict(self.quotes[FUNDS[0]])}
        del broken[FUNDS[0]][self.days[-50]]
        with self.assertRaises(ValueError):
            snapshot(broken, self.days[-1])
        with self.assertRaises(ValueError):
            snapshot(self.quotes, self.days[-1]+timedelta(days=7))

    def test_no_false_wins(self):
        cuts = anchors(self.days, len(self.days)-1)
        days = self.days[cuts[0]:]
        values = self.series[MARKET][cuts[0]:]
        normalized = [v / values[0] for v in values]
        r = performance(normalized, values, days, list(range(0, len(days), 5)), anchors(days, len(days)-1))
        self.assertEqual(r['wins'], 0)
        self.assertEqual(r['weekWins'], 0)

    def test_spy_missing(self):
        bad = {**self.quotes, MARKET:dict(self.quotes[MARKET])}
        del bad[MARKET][self.days[-1]]
        with self.assertRaisesRegex(ValueError, 'Mismatched'):
            snapshot(bad, self.days[-1])

    def test_holiday_next_close(self):
        days = self.days[-25:]
        del days[15]  # Monday holiday. Friday index 14, next session Tuesday 15.
        series = {MARKET:[100]*len(days), FUNDS[0]:[100]*15+[200]+[220]*(len(days)-16)}
        def fake_signal(i):
            return dict.fromkeys(RULES, MARKET if i < 14 else FUNDS[0])
        with patch('benchmark.indicators', side_effect=lambda d, s, i:i), patch('benchmark.signals', side_effect=fake_signal):
            paths, changes, points = run(days, series, 10)
        self.assertEqual(points[0], 5)
        self.assertEqual(changes['combined'], 1)
        self.assertAlmostEqual(paths['combined'][-1], (1-COST)**2*1.1)

    def test_freeze_and_forward(self):
        end = self.days[-1]
        previous = snapshot(self.quotes, end-timedelta(days=14))
        validate(previous)
        current = snapshot(self.quotes, end, previous)
        validate(current)
        self.assertEqual(current['history'][1]['pick'], previous['pick'])
        self.assertEqual(current['history'][1]['entry'], str(end-timedelta(days=11)))
        self.assertEqual(current['history'][1]['exit'], str(end-timedelta(days=4)))
        self.assertIs(snapshot(self.quotes, end, current), current)

    def test_select_without_future_reranking(self):
        market = dict(training=.10, check=.10, cagr=.10)
        results = {k:dict(training=.11, check=.25, cagr=.18, wins=5) for k in RULES}
        results['six'].update(training=.14, check=.08)
        self.assertEqual(select_rule(results, market), ('six', False))
        results['six'].update(check=.12)
        self.assertEqual(select_rule(results, market), ('six', True))
        results['six'].update(wins=2)
        self.assertEqual(select_rule(results, market), ('six', False))

    def test_source_contract(self):
        payload = base64.b64encode(struct.pack('<2f', 10000., 10100.)).decode()
        tags = ''.join(f'label: "{s}",window.decodeFloat32Column("{payload}"),' for s in PANEL)
        html = ('Total Return Stock Chart (Dividends Reinvested) sharedDatesColumnInput = [16437,3];'
                '<script>window.sharedDatesColumn, '+tags+' price_chart_plot_holder</script>')
        self.assertEqual(parse_chart(html)['SPY'][date(2015,1,5)], 10100.)
        with self.assertRaises(ValueError):
            parse_chart(html.replace('label: "SPY"', 'label: "BAD"'))
        self.assertEqual(adjusted([{'t':'2026-12-24','a':100,'c':105}]), {date(2026,12,24):100})
        with self.assertRaises(ValueError):
            adjusted([{'t':'2026-12-24','c':105}])

    def test_published(self):
        if OUT.exists():
            validate(json.loads(OUT.read_text()))

if __name__ == '__main__':
    unittest.main()
