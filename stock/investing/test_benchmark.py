"""Deterministic regression checks for the five-year benchmark."""
import unittest
from benchmark import (OUT, MARKET, PANEL, FUNDS, date, timedelta, json, validate,
                       snapshot, drawdown, signals, indicators, run, COST)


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

    def test_published(self):
        if OUT.exists():
            validate(json.loads(OUT.read_text()))

if __name__ == '__main__':
    unittest.main()
