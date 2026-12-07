# Methodology

This file holds the method details and the list of scripts. The README has the summary.

## Method

Models are fit on Q1 2016 to Q3 2024 and tested on Q4 2024 to Q1 2026, the six quarters from the start of the drop. A seasonal naive baseline, Holt's exponential smoothing with a damped trend and an ARIMA chosen by AIC are compared on MAE and MAPE. Because one holdout from one start point can be lucky or unlucky, a rolling-origin test repeats the comparison on normal quarters: the cut moves forward one quarter at a time from Q4 2019 to Q1 2023, the models are refit on all quarters up to each cut, and each forecasts the next six quarters, all at or before Q3 2024. The final forecasts use all quarters, with and without a level-shift term from Q4 2024, and report 80% and 95% prediction intervals. The same forecasts are repeated in Excel and R, and a Power BI report shows them with the forecast visual.

![Data flow](images/diagram-dataflow.svg)

Health Infobase CSV to holdout tests, forecasts, Excel and Power BI, plus the event chart and the drug-checking values read from the Toronto dashboard.

![Holdout and forecast steps](images/diagram-lifecycle.svg)

How each series moves through 02_holdout_and_forecast.py.

## Scripts and outputs

`scripts/01_load_and_profile.py` reads the raw CSV, lists every Ontario and Canada series with its first and last period and its count of missing values (`data/processed/series_inventory.csv`), and writes the quarterly counts in long form (`data/processed/quarterly_on_ca.csv`).

`scripts/02_holdout_and_forecast.py` fits the three models on Q1 2016 (Q1 2018 for stimulant deaths) to Q3 2024, scores them on Q4 2024 to Q1 2026, refits ARIMA on all quarters with and without a level-shift dummy, and writes the results and charts.

`scripts/03_ontario_vs_canada.py` compares annual crude rates for 2016 to 2025 (2026 has only January to March).

`scripts/04_build_excel.py` builds `excel/ontario_forecast.xlsx`, which repeats the holdout test and the forecast with Excel formulas (FORECAST.ETS and FORECAST.ETS.CONFINT, seasonality 4) next to a seasonal naive baseline.

`scripts/05_forecast.R` repeats the holdout test and forecast in R with the forecast package (snaive, ets, auto.arima, and auto.arima with a level-shift regressor). It writes `results/r_holdout_metrics.csv`, `results/r_forecasts.csv` and `docs/images/r_forecast_<series>.png`. Run it with `Rscript scripts/05_forecast.R` after script 01; it needs the forecast package.

`scripts/06_powerbi_export.py` writes `powerbi/powerbi_quarterly.csv` (actual counts for Ontario and Canada plus the Ontario forecasts with interval bounds). `dashboard/POWERBI_STEPS.md` has the steps for building the report.

`scripts/07_event_timeline.py` draws Ontario opioid and stimulant deaths per quarter from Q1 2022 with the events in `data/events.csv` and writes `docs/images/event_timeline.png`.

`scripts/08_rolling_origin.py` runs the rolling-origin test: the same three models at 14 cuts from Q4 2019 to Q1 2023, six quarters ahead each, with no test quarter after Q3 2024. It writes `results/rolling_origin_summary.csv` (MAE, MAPE and ARIMA 95% interval coverage per series and model) and `results/rolling_origin_by_horizon.csv` (the same by quarters ahead).

To run them: `pip install -r requirements.txt`, then run the Python scripts in number order from the repository root. Script 05 needs R and the forecast package.
