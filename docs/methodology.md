# Methodology

This file holds the method details and the list of scripts. The README has the summary.

## Method

The project fits the models on Q1 2016 to Q3 2024 and tests them on Q4 2024 to Q1 2026. These six quarters start at the drop. The project compares a seasonal naive baseline, Holt's exponential smoothing with a damped trend, and an ARIMA chosen by AIC, on MAE and MAPE. One holdout from one start point can be lucky or unlucky. A rolling-origin test therefore repeats the comparison on normal quarters. The cut moves forward one quarter at a time, from Q4 2019 to Q1 2023. The project refits the models on all quarters up to each cut. Each model forecasts the next six quarters, all at or before Q3 2024. The final forecasts use all quarters, with and without a level-shift term from Q4 2024. They report 80% and 95% prediction intervals. The project repeats the same forecasts in Excel and R. A Power BI report shows them with the forecast visual.

![Data flow](images/diagram-dataflow.svg)

Health Infobase CSV to holdout tests, forecasts, Excel and Power BI, plus the event chart and the drug-checking values read from the Toronto dashboard.

![Holdout and forecast steps](images/diagram-lifecycle.svg)

How each series moves through 02_holdout_and_forecast.py.

## Scripts and outputs

`scripts/01_load_and_profile.py` reads the raw CSV. It lists every Ontario and Canada series with its first and last period and its count of missing values (`data/processed/series_inventory.csv`). It writes the quarterly counts in long form (`data/processed/quarterly_on_ca.csv`).

`scripts/02_holdout_and_forecast.py` fits the three models on Q1 2016 (Q1 2018 for stimulant deaths) to Q3 2024. It scores them on Q4 2024 to Q1 2026. It refits ARIMA on all quarters, with and without a level-shift dummy. It writes the results and charts.

`scripts/03_ontario_vs_canada.py` compares annual crude rates for 2016 to 2025 (2026 has only January to March).

`scripts/04_build_excel.py` builds `excel/ontario_forecast.xlsx`. The workbook repeats the holdout test and the forecast with Excel formulas (FORECAST.ETS and FORECAST.ETS.CONFINT, seasonality 4). It places a seasonal naive baseline next to them.

`scripts/05_forecast.R` repeats the holdout test and forecast in R with the forecast package. It uses snaive, ets, auto.arima, and auto.arima with a level-shift regressor. It writes `results/r_holdout_metrics.csv`, `results/r_forecasts.csv` and `docs/images/r_forecast_<series>.png`. Run it with `Rscript scripts/05_forecast.R` after script 01; it needs the forecast package.

`scripts/06_powerbi_export.py` writes `powerbi/powerbi_quarterly.csv`. The file holds actual counts for Ontario and Canada, plus the Ontario forecasts with interval bounds. `dashboard/POWERBI_STEPS.md` has the steps for building the report.

`scripts/07_event_timeline.py` draws Ontario opioid and stimulant deaths per quarter from Q1 2022. It marks the events in `data/events.csv` and writes `docs/images/event_timeline.png`.

`scripts/08_rolling_origin.py` runs the rolling-origin test. It runs the same three models at 14 cuts from Q4 2019 to Q1 2023, six quarters ahead each. No test quarter falls after Q3 2024. It writes `results/rolling_origin_summary.csv` (MAE, MAPE and ARIMA 95% interval coverage per series and model). It also writes `results/rolling_origin_by_horizon.csv`, which gives the same measures by quarters ahead.

To run them: `pip install -r requirements.txt`, then run the Python scripts in number order from the repository root. Script 05 needs R and the forecast package.
