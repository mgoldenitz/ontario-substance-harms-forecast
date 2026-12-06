"""Rolling-origin test of the same three models on quarters before the 2024 drop.

The cut (origin) moves forward one quarter at a time, from 2019 Q4 to 2023 Q1.
At each cut the models are fit on all quarters up to the cut (expanding window)
and forecast the next 6 quarters. Every test quarter is at or before 2024 Q3,
so this measures accuracy in normal quarters; the drop stays in script 02.

Input: data/processed/quarterly_on_ca.csv (from 01_load_and_profile.py)
Output: results/rolling_origin_by_horizon.csv, results/rolling_origin_summary.csv
"""
import itertools
import warnings
from pathlib import Path

import numpy as np
import pandas as pd
from statsmodels.tsa.arima.model import ARIMA
from statsmodels.tsa.holtwinters import ExponentialSmoothing

warnings.filterwarnings("ignore")

ROOT = Path(__file__).resolve().parents[1]
RESULTS = ROOT / "results"
RESULTS.mkdir(exist_ok=True)

FIRST_CUT = pd.Period("2019Q4", freq="Q")  # stimulant deaths start 2018 Q1: 8 quarters to fit
LAST_TEST = pd.Period("2024Q3", freq="Q")  # last quarter before the drop
H = 6  # same length as the holdout in script 02

SERIES = {
    "opioid_deaths": ("Opioids", "Deaths"),
    "stimulant_deaths": ("Stimulants", "Deaths"),
    "opioid_hospitalizations": ("Opioids", "Hospitalizations"),
    "stimulant_hospitalizations": ("Stimulants", "Hospitalizations"),
}

q = pd.read_csv(ROOT / "data" / "processed" / "quarterly_on_ca.csv")
q["period"] = pd.PeriodIndex(q["Year_Quarter"].str.replace(" ", ""), freq="Q")


# The three models below are the same as in 02_holdout_and_forecast.py.
# They are copied because importing script 02 would run all of it.
def get_series(substance, source):
    s = q[(q.Substance == substance) & (q.Source == source) & (q.Region == "Ontario")]
    return s.set_index("period")["Value_num"].sort_index().astype(float)


def seasonal_naive(train, h):
    last_year = train[-4:]
    return np.array([last_year[i % 4] for i in range(h)])


def holt(train, h):
    return ExponentialSmoothing(train, trend="add", damped_trend=True).fit().forecast(h)


def best_arima(y):
    """Grid search p, q in 0..2 and d in 0..1; keep the lowest AIC."""
    best = None
    for p, d, qq in itertools.product(range(3), range(2), range(3)):
        try:
            fit = ARIMA(y, order=(p, d, qq), trend="c" if d == 0 else "n").fit()
        except Exception:
            continue
        if best is None or fit.aic < best[1].aic:
            best = ((p, d, qq), fit)
    return best


rows = []
for name, (substance, source) in SERIES.items():
    y = get_series(substance, source)
    cuts = pd.period_range(FIRST_CUT, LAST_TEST - H, freq="Q")
    for cut in cuts:
        train = y[y.index <= cut].to_numpy()
        test = y[(y.index > cut) & (y.index <= cut + H)]
        assert len(test) == H and test.index.max() <= LAST_TEST  # no quarter from the drop

        order, fit = best_arima(train)
        fc = fit.get_forecast(H)
        ci = fc.conf_int(alpha=0.05)
        preds = {
            "Seasonal naive": seasonal_naive(train, H),
            "Holt (damped)": holt(train, H),
            "ARIMA (AIC)": np.asarray(fc.predicted_mean),
        }
        actual = test.to_numpy()
        for model, p in preds.items():
            for i in range(H):
                rows.append({
                    "series": name, "model": model, "cut": str(cut), "horizon": i + 1,
                    "actual": actual[i], "predicted": float(p[i]),
                    "in_pi95": bool(ci[i, 0] <= actual[i] <= ci[i, 1]) if model.startswith("ARIMA") else None,
                })

df = pd.DataFrame(rows)
df["abs_err"] = (df.predicted - df.actual).abs()
df["ape"] = df.abs_err / df.actual * 100


def summarize(groups):
    out = df.groupby(groups).agg(
        forecasts=("abs_err", "size"),
        MAE=("abs_err", "mean"),
        MAPE=("ape", "mean"),
        pi95_coverage=("in_pi95", lambda s: s.dropna().astype(float).mean() * 100),
    ).round(1).reset_index()
    return out


by_h = summarize(["series", "model", "horizon"])
summary = summarize(["series", "model"])
summary["cuts"] = summary.forecasts // H
by_h.to_csv(RESULTS / "rolling_origin_by_horizon.csv", index=False)
summary.to_csv(RESULTS / "rolling_origin_summary.csv", index=False)

pd.set_option("display.width", 200)
print(summary.to_string(index=False))
print()
print(by_h[by_h.horizon.isin([1, 6])].to_string(index=False))
