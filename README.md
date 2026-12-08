# Ontario substance harms forecast

How many opioid and stimulant related deaths and hospitalizations should Ontario expect from Q2 2026 to Q2 2027? How wide is the uncertainty? Does Ontario's trend follow Canada's?

[![Film A poster](films/poster-news-90s.jpg)](films/news-90s.mp4)

[Film A: Three stories on Ontario's opioid deaths](films/news-90s.mp4) (1 min 49 s, news style).

Status: Python, Excel, R and Power BI versions done. The working plan is in [docs/SCOPE.md](docs/SCOPE.md).

## Data

Health Infobase publishes the Public Health Agency of Canada's opioid and stimulant harms data (https://health-infobase.canada.ca/substance-related-harms/opioids-stimulants/). The project downloaded it on 25 October 2026 as `data/raw/SubstanceHarmsData.csv`. The file has 33,250 rows. It covers deaths, hospitalizations, emergency department visits and EMS responses for Canada and each province and territory, by year and by quarter. The file marks 4,543 values as "Suppr.".

The series used here are Ontario and Canada overall quarterly counts:

- Opioid toxicity deaths, Q1 2016 to Q1 2026 (41 quarters)
- Stimulant toxicity deaths, Q1 2018 to Q1 2026 (33 quarters)
- Opioid-related poisoning hospitalizations, Q1 2016 to Q1 2026
- Stimulant-related poisoning hospitalizations, Q1 2016 to Q1 2026

None of these Ontario series has a suppressed quarter. Ontario EMS responses start in 2017 and have five suppressed quarters, so the project leaves them out. The project compares Ontario with Canada using annual crude rates per 100,000.

Ontario's counts dropped sharply at the end of 2024. Opioid deaths were 581 in Q3 2024, 436 in Q4 2024 and 330 in Q1 2025. They stayed between 327 and 398 through Q1 2026. Stimulant deaths fell from 569 to 348 over the same three quarters.

## Method

The project fits the models on Q1 2016 to Q3 2024. It tests them on Q4 2024 to Q1 2026. The full method, the rolling-origin test and the forecasts are in [docs/methodology.md](docs/methodology.md).

## Results

In short:

- Every model missed the drop that began in late 2024. The best one over-forecast Ontario opioid deaths by 207 per quarter (57%).
- The models were not weak. In 14 tests on earlier, normal quarters, the same model was off by only 85 per quarter (13%).
- The forecast for Q2 2027 is about 389 opioid deaths per quarter. The ARIMA(0,1,0) 95% range widens to 70 to 708 (87 to 691 with a level-shift term).
- Ontario's opioid death rate fell 38% in 2025, against 15% for Canada.
- The drop began before any supervised consumption site closed. In Toronto, fentanyl became weaker and veterinary tranquilizers became more common in the same quarter.

### Holdout test: every model missed the drop

The project trained the models on data up to Q3 2024. It asked each model to forecast the next six quarters. All of them forecast too high, because nothing in the earlier data pointed to a drop. For opioid deaths, the best model was ARIMA(0,1,0). It was off by 207 deaths per quarter (MAPE 57%). Only 3 of the 6 actual values fell inside its 95% interval. The seasonal naive baseline was off by 242 (66%). Stimulant deaths had a similar error (about 189, 50%). Hospitalizations were easier to forecast (MAPE 26.5% for opioids, 17% for stimulants). Details: `results/holdout_metrics.csv`.

![Holdout test for Ontario opioid deaths](docs/images/holdout_opioid_deaths.png)

### Rolling-origin test: the models work in normal quarters

To check whether the models were simply weak, the project repeated the test at 14 start points from Q4 2019 to Q1 2023. All of them came before the drop. Here ARIMA was off by 85 opioid deaths per quarter (MAPE 13%) and by 69 stimulant deaths (13%). Its 95% interval held the real value 93% to 98% of the time. The intervals are about the right width. The large holdout error comes from the drop, not from the models. Details: `results/rolling_origin_summary.csv` and `results/rolling_origin_by_horizon.csv`.

### Forecast to Q2 2027

Refit on all quarters, ARIMA forecasts about 389 opioid deaths per quarter from Q2 2026 to Q2 2027. This model is a random walk. It carries the last value (389 in Q1 2026) forward. Only the uncertainty grows. Its 95% interval is 247 to 532 in Q2 2026 and 70 to 708 by Q2 2027 (80%: 296 to 482, and 181 to 597). A level-shift term for the Q4 2024 drop narrows the interval to 254 to 524 and 87 to 691 (80%: 301 to 477, and 191 to 587). It does not move the opioid death forecast. If Health Infobase revises the Q1 2026 count, the forecast moves by the same amount. All forecasts are in `results/forecasts.csv` and the charts in `docs/images/`.

![Ontario forecast page](docs/images/powerbi_ontario_forecast.png)

### Python, R and Excel agree

For opioid deaths, R's auto.arima and the Python model search select the same model, ARIMA(0,1,0). Both give the same holdout error (207.3) and the same forecast (389). Excel's FORECAST.ETS has the largest error (MAPE 84%). Its exponential smoothing model includes the upward trend from before the drop.

### Ontario fell faster than Canada

Ontario's opioid death rate fell from 14.0 per 100,000 in 2024 to 8.7 in 2025 (down 38%). Canada's fell from 16.2 to 13.7 (down 15%). Ontario's stimulant death rate fell from 13.2 to 9.3, and Canada's from 14.2 to 13.3. Canada's totals include Ontario, so the gap with the rest of the country is larger than these figures show. The rates are in `results/ontario_vs_canada_rates.csv`.

![Ontario vs Canada page](docs/images/powerbi_ontario_vs_canada.png)

### What changed in late 2024?

Provincial policy does not explain the timing. Ontario announced HART hubs on 20 August 2024. The nine supervised consumption sites were due to close at the end of March 2025. Opioid deaths had already fallen from 581 in Q3 2024 to 330 in Q1 2025, before any site closed. Opioid deaths also fell nationally. CATIE reports falls of 15.4% in Ontario and 17.1% across Canada in 2024 ([CATIE, 1 August 2025](https://www.catie.ca/prevention-in-focus/reported-drug-toxicity-deaths-dropped-in-parts-of-canada-in-2024-but-whats)). The Health Infobase file in this repository gives 14.3% and 17.5%, from a different data release. CATIE lists several possible causes. None of them is proven.

The Toronto Drug Checking Service [dashboard](https://public.tableau.com/app/profile/karen.mcdonald5803/viz/Newproposedwebsitevizs/DB-Noteworthydrugsinexpectedfentanylsamples), read 25 November 2026, shows a change in the drug supply in the same quarter:

- A veterinary tranquilizer (xylazine or medetomidine) was in 25% of expected-fentanyl samples in Q3 2024 (113 of 452). The share was 43% in Q4 2024 (299 of 697), 51% in October 2024 (120 of 236) and 76% in March 2025 (142 of 187). The service itself reported 81% for 22 February to 7 March 2025 ([CBC News](https://www.cbc.ca/news/canada/toronto/veterinary-tranquilizers-fentanyl-testing-toronto-1.7484674)). It first found medetomidine in December 2023 (4 of 112 samples).
- The main opioid changed. Fluorofentanyl fell from 81% of samples in August 2024 to 15% in January 2025. Methylfentanyl-related drugs rose from 28% to 65% in November 2024. The fluorofentanyl and methylfentanyl shares were read from the dashboard and are not in a repository data file.
- The median fentanyl amount fell from 5.0% of the sample in August 2024 to 0.7% in November 2024. It stayed at 2.0% or less up to June 2025.

These samples come only from Toronto and from people who chose to use the service. Monthly counts before October 2024 are small. The number of samples rose from 136 in September 2024 to 270 in November 2024. Part of the fentanyl fall may also come from a change to fentanyl analogues. The timing matches the drop. It does not show that the supply change caused it. The chart notes use the events only. The models do not use them. Sources and monthly data are in `data/events.csv`, `data/drug_checking_tranquilizers_monthly.csv` and `data/drug_checking_fentanyl_amount_monthly.csv`.

![Ontario deaths with policy events](docs/images/event_timeline.png)

![Policy, drug supply and deaths, August 2024 to March 2025](docs/images/diagram-timeline.svg)

This chart shows Ontario policy dates, Toronto drug-checking values and Ontario opioid deaths from August 2024 to March 2025. Dates show month and day. The chart plots each monthly drug-checking value on the first day of its month. It plots each death count, a quarter total, at mid-quarter.

![Why did deaths fall](docs/images/diagram-why-fall.svg)

CATIE's possible causes of the drop, grouped by what this project's data can show. "Supported" means the Toronto data show the change in the same quarter as the drop. It does not show cause.

## Power BI report

`dashboard/ontario_forecast.pbix` has three pages, also exported as `dashboard/ontario_forecast.pdf`. The forecast page shows each Ontario series with the Python ARIMA forecast and its 95% interval (image under [Forecast to Q2 2027](#forecast-to-q2-2027)). The Ontario vs Canada page compares annual rates (image under [Ontario fell faster than Canada](#ontario-fell-faster-than-canada)). The forecast check page, below, uses Power BI's built-in forecast on opioid deaths. With the last six quarters hidden, it predicted about 600 deaths per quarter for Q4 2024 to Q1 2026. That is the same over-forecast as the other tools.

![Power BI forecast check page](docs/images/powerbi_forecast_check.png)

## Films

Film A is at the top of this page.

[![Film B poster](films/poster-chart-150s.jpg)](films/chart-150s.mp4)

[Film B: The next dot is still empty](films/chart-150s.mp4) (2 min 49 s, one chart).

## How to reproduce

The raw file is in the repository: `data/raw/SubstanceHarmsData.csv`, downloaded 25 October 2026. The download URL is in the header of `scripts/01_load_and_profile.py`.

- Create a virtual environment and install the pinned packages:
  `python -m venv .venv`, then `.venv\Scripts\activate`, then `pip install -r requirements.txt`.
- Run all analysis scripts in order from the repository root: `bash run_all.sh` (Git Bash on Windows). Script 05 needs R and the `forecast` package. `run_all.sh` skips it when `Rscript` is not found.
  `results/forecasts.csv` is the committed run. A new run can give different values in some ARIMA rows. For example, stimulant hospitalizations in Q2 2026 may differ from the committed file, which has 228.0.
- Open `dashboard/ontario_forecast.pbix` in Power BI Desktop. The report reads `powerbi/powerbi_quarterly.csv` by its absolute path. If the folder moves, point the data source to the new path. Report steps are in `dashboard/POWERBI_STEPS.md`.
- Run the checks: `pip install pytest==9.2.0 ruff==0.17.6`, then `ruff check` and `pytest tests -q`.

R packages: `forecast` (script 05). R version: not recorded in this repository.

## Limitations

Recent quarters are preliminary and Health Infobase revises earlier quarters with each release, so results depend on the download date. Death and hospitalization counts come from different systems. Deaths come from coroners and medical examiners. Hospitalizations come from hospital discharge records. Definitions vary by province. A forecast extends past patterns and cannot anticipate a change in the drug supply or in policy. The file marks 4,543 values as "Suppr.". None of the Ontario series used here has a suppressed quarter.

## Future work

The project plans to use the Canadian Substance Use Survey as context, as `docs/SCOPE.md` describes. This repository holds no survey data. The project has not yet read the Health Infobase data notes on preliminary quarters. The unit tests in `tests/` cover the parsing and forecast helpers only. The model scripts run but have no tests.

## Tools

Python (pandas, statsmodels), R, Excel, Power BI.

## Data licence

Health Infobase publishes its data under the Open Government Licence - Canada. Code in this repository is under the MIT License. Each data source keeps its own licence and terms. This includes CATIE, CBC News and the Toronto Drug Checking Service dashboard named in the Results section.
