# Ontario Substance Harms Forecast

How many opioid and stimulant related deaths and hospitalizations should Ontario expect from Q2 2026 to Q2 2027, how wide is the uncertainty, and does Ontario's trend follow Canada's?

[![Film A poster](films/poster-news-90s.jpg)](films/news-90s.mp4)

[Film A: Three stories on Ontario's opioid deaths](films/news-90s.mp4) (1 min 49 s, news style).

Status: Python, Excel, R and Power BI versions done. The working plan is in [docs/SCOPE.md](docs/SCOPE.md).

## Data

The source is the Public Health Agency of Canada's opioid and stimulant harms data on Health Infobase (https://health-infobase.canada.ca/substance-related-harms/opioids-stimulants/), downloaded 25 October 2026 as `data/raw/SubstanceHarmsData.csv`. The file has 33,250 rows covering deaths, hospitalizations, emergency department visits and EMS responses for Canada and each province and territory, by year and by quarter. 4,543 values are marked "Suppr.".

The series used here are Ontario and Canada overall quarterly counts:

- Opioid toxicity deaths, Q1 2016 to Q1 2026 (41 quarters)
- Stimulant toxicity deaths, Q1 2018 to Q1 2026 (33 quarters)
- Opioid-related poisoning hospitalizations, Q1 2016 to Q1 2026
- Stimulant-related poisoning hospitalizations, Q1 2016 to Q1 2026

None of these Ontario series has a suppressed quarter. Ontario EMS responses start in 2017 and have five suppressed quarters, so they are left out. Annual crude rates per 100,000 are used to compare Ontario with Canada.

Ontario's counts dropped sharply at the end of 2024. Opioid deaths were 581 in Q3 2024, 436 in Q4 2024 and 330 in Q1 2025, and stayed between 327 and 398 through Q1 2026. Stimulant deaths fell from 569 to 348 over the same three quarters.

## Method

Models are fit on Q1 2016 to Q3 2024 and tested on Q4 2024 to Q1 2026, the six quarters from the start of the drop. A seasonal naive baseline, Holt's exponential smoothing with a damped trend and an ARIMA chosen by AIC are compared on MAE and MAPE. Because one holdout from one start point can be lucky or unlucky, a rolling-origin test repeats the comparison on normal quarters: the cut moves forward one quarter at a time from Q4 2019 to Q1 2023, the models are refit on all quarters up to each cut, and each forecasts the next six quarters, all at or before Q3 2024. The final forecasts use all quarters, with and without a level-shift term from Q4 2024, and report 80% and 95% prediction intervals. The same forecasts are repeated in Excel and R, and a Power BI report shows them with the forecast visual.

![Data flow](docs/images/diagram-dataflow.svg)

Health Infobase CSV to holdout tests, forecasts, Excel and Power BI, plus the event chart and the drug-checking values read from the Toronto dashboard.

![Holdout and forecast steps](docs/images/diagram-lifecycle.svg)

How each series moves through 02_holdout_and_forecast.py.

## Results

In short:

- Every model missed the drop that began in late 2024. The best one over-forecast Ontario opioid deaths by 207 per quarter (57%).
- The models were not weak. In 14 tests on earlier, normal quarters, the same model was off by only 85 per quarter (13%).
- The forecast to Q2 2027 is about 389 opioid deaths per quarter, with a 95% range that widens to 87 to 691.
- Ontario's opioid death rate fell 38% in 2025, against 15% for Canada.
- The drop began before any supervised consumption site closed. In Toronto, fentanyl became weaker and veterinary tranquilizers became more common in the same quarter.

### Holdout test: every model missed the drop

The models were trained on data up to Q3 2024 and asked to forecast the next six quarters. All of them forecast too high, because nothing in the earlier data pointed to a drop. For opioid deaths the best model, ARIMA(0,1,0), was off by 207 deaths per quarter (MAPE 57%), and only 3 of the 6 actual values fell inside its 95% interval. The seasonal naive baseline was off by 242 (66%). Stimulant deaths had a similar error (about 189, 50%). Hospitalizations were easier to forecast (MAPE 25% for opioids, 17% for stimulants). Details: `results/holdout_metrics.csv`.

![Holdout test for Ontario opioid deaths](docs/images/holdout_opioid_deaths.png)

### Rolling-origin test: the models work in normal quarters

To check whether the models were simply weak, the test was repeated at 14 start points from Q4 2019 to Q1 2023, all before the drop. Here ARIMA was off by 85 opioid deaths per quarter (MAPE 13%) and by 69 stimulant deaths (13%). Its 95% interval held the real value 93% to 98% of the time, so the intervals are about the right width. The large holdout error comes from the drop, not from the models. Details: `results/rolling_origin_summary.csv` and `results/rolling_origin_by_horizon.csv`.

### Forecast to Q2 2027

Refit on all quarters, ARIMA forecasts about 389 opioid deaths per quarter from Q2 2026 to Q2 2027. This model is a random walk: it carries the last value (389 in Q1 2026) forward, and only the uncertainty grows. The 95% interval is 254 to 524 in Q2 2026 and 87 to 691 by Q2 2027. A level-shift term for the Q4 2024 drop makes the interval narrower but does not move the opioid death forecast. If Health Infobase revises the Q1 2026 count, the forecast moves by the same amount. All forecasts are in `results/forecasts.csv` and the charts in `docs/images/`.

![Ontario forecast page](docs/images/powerbi_ontario_forecast.png)

### Python, R and Excel agree

For opioid deaths, R's auto.arima and the Python model search give the same model, ARIMA(0,1,0), with the same holdout error (207.3) and the same forecast (389). Excel's FORECAST.ETS has the largest error (MAPE 84%), because its exponential smoothing model includes the upward trend from before the drop.

### Ontario fell faster than Canada

Ontario's opioid death rate fell from 14.0 per 100,000 in 2024 to 8.7 in 2025 (down 38%). Canada's fell from 16.2 to 13.7 (down 15%). Ontario's stimulant death rate fell from 13.2 to 9.3, and Canada's from 14.2 to 13.3. Canada's totals include Ontario, so the gap with the rest of the country is larger than these figures show. The rates are in `results/ontario_vs_canada_rates.csv`.

![Ontario vs Canada page](docs/images/powerbi_ontario_vs_canada.png)

### What changed in late 2024?

Provincial policy does not explain the timing. Ontario announced HART hubs on 20 August 2024, and the nine supervised consumption sites were due to close at the end of March 2025. Opioid deaths had already fallen from 581 in Q3 2024 to 330 in Q1 2025, before any site closed. The decline was also national: opioid deaths fell 15.4% in Ontario and 17.1% across Canada in 2024 ([CATIE, 1 August 2025](https://www.catie.ca/prevention-in-focus/reported-drug-toxicity-deaths-dropped-in-parts-of-canada-in-2024-but-whats)), and CATIE lists several possible causes, none of them proven.

Toronto's Drug Checking Service ([dashboard](https://public.tableau.com/app/profile/karen.mcdonald5803/viz/Newproposedwebsitevizs/DB-Noteworthydrugsinexpectedfentanylsamples), read 25 November 2026) shows a change in the drug supply in the same quarter:

- A veterinary tranquilizer (xylazine or medetomidine) was in 25% of expected-fentanyl samples in Q3 2024, 51% in October 2024 and 76% in March 2025. The service itself reported 81% for 22 February to 7 March 2025 ([CBC News](https://www.cbc.ca/news/canada/toronto/veterinary-tranquilizers-fentanyl-testing-toronto-1.7484674)). It first found medetomidine in December 2023 (4 of 112 samples).
- The main opioid changed: fluorofentanyl fell from 81% of samples in August 2024 to 15% in January 2025, and methylfentanyl-related drugs rose from 28% to 65% in November 2024.
- The median fentanyl amount fell from 5.0% of the sample in August 2024 to 0.7% in November 2024, and stayed at 2.0% or less to November 2026.

These samples come only from Toronto and from people who chose to use the service, the monthly counts before October 2024 are small, and the number of samples rose from 136 in September 2024 to 270 in November 2024. Part of the fentanyl fall can also come from a change to fentanyl analogues. The timing matches the drop, but it does not show that the supply change caused it. The events are chart notes only, not model inputs. Sources and monthly data are in `data/events.csv`, `data/drug_checking_tranquilizers_monthly.csv` and `data/drug_checking_fentanyl_amount_monthly.csv`.

![Ontario deaths with policy events](docs/images/event_timeline.png)

![Policy, drug supply and deaths, August 2024 to March 2025](docs/images/diagram-timeline.svg)

Ontario policy dates, Toronto drug-checking values and Ontario opioid deaths from August 2024 to March 2025 (dates show month and day). Drug-checking values are monthly and drawn on the first day of the month. Death counts are quarter totals drawn at mid-quarter.

![Why did deaths fall](docs/images/diagram-why-fall.svg)

CATIE's possible causes of the drop, grouped by what this project's data can show. "Supported" means the Toronto data show the change in the same quarter as the drop. It does not show cause.

## Power BI Report

`dashboard/ontario_forecast.pbix` has three pages, also exported as `dashboard/ontario_forecast.pdf`. The forecast page shows each Ontario series with the Python ARIMA forecast and its 95% interval (image under [Forecast to Q2 2027](#forecast-to-q2-2027)). The Ontario vs Canada page compares annual rates (image under [Ontario fell faster than Canada](#ontario-fell-faster-than-canada)). The forecast check page, below, uses Power BI's built-in forecast on opioid deaths: with the last six quarters hidden it predicted about 600 deaths per quarter for Q4 2024 to Q1 2026, the same over-forecast as the other tools.

![Power BI forecast check page](docs/images/powerbi_forecast_check.png)

## Films

Film A is at the top of this page.

[![Film B poster](films/poster-chart-150s.jpg)](films/chart-150s.mp4)

[Film B: The next dot is still empty](films/chart-150s.mp4) (2 min 49 s, one chart).

## Files

`scripts/01_load_and_profile.py` reads the raw CSV, lists every Ontario and Canada series with its first and last period and its count of missing values (`data/processed/series_inventory.csv`), and writes the quarterly counts in long form (`data/processed/quarterly_on_ca.csv`).

`scripts/02_holdout_and_forecast.py` fits the three models on Q1 2016 (Q1 2018 for stimulant deaths) to Q3 2024, scores them on Q4 2024 to Q1 2026, refits ARIMA on all quarters with and without a level-shift dummy, and writes the results and charts.

`scripts/03_ontario_vs_canada.py` compares annual crude rates for 2016 to 2025 (2026 has only January to March).

`scripts/04_build_excel.py` builds `excel/ontario_forecast.xlsx`, which repeats the holdout test and the forecast with Excel formulas (FORECAST.ETS and FORECAST.ETS.CONFINT, seasonality 4) next to a seasonal naive baseline.

`scripts/05_forecast.R` repeats the holdout test and forecast in R with the forecast package (snaive, ets, auto.arima, and auto.arima with a level-shift regressor). It writes `results/r_holdout_metrics.csv`, `results/r_forecasts.csv` and `docs/images/r_forecast_<series>.png`. Run it with `Rscript scripts/05_forecast.R` after script 01; it needs the forecast package.

`scripts/06_powerbi_export.py` writes `powerbi/powerbi_quarterly.csv` (actual counts for Ontario and Canada plus the Ontario forecasts with interval bounds). `dashboard/POWERBI_STEPS.md` has the steps for building the report.

`scripts/07_event_timeline.py` draws Ontario opioid and stimulant deaths per quarter from Q1 2022 with the events in `data/events.csv` and writes `docs/images/event_timeline.png`.

`scripts/08_rolling_origin.py` runs the rolling-origin test: the same three models at 14 cuts from Q4 2019 to Q1 2023, six quarters ahead each, with no test quarter after Q3 2024. It writes `results/rolling_origin_summary.csv` (MAE, MAPE and ARIMA 95% interval coverage per series and model) and `results/rolling_origin_by_horizon.csv` (the same by quarters ahead).

To run them: `pip install -r requirements.txt`, then run the Python scripts in number order from the repository root. Script 05 needs R and the forecast package.

## Limitations

Recent quarters are preliminary and Health Infobase revises earlier quarters with each release, so results depend on the download date. Death and hospitalization counts come from different systems (coroners and medical examiners for deaths, hospital discharge records for hospitalizations), and definitions vary by province. A forecast extends past patterns and cannot anticipate a change in the drug supply or in policy.

## Tools

Python (pandas, statsmodels), R, Excel, Power BI.

## Data licence

Health Infobase data are published under the Open Government Licence - Canada. Code in this repository is under the MIT License.
