# Facts used in the film

Every number in the narration, the chart and the notes, with the file it comes from. All paths are relative to the repository root. Checked on 5 December 2026 against the files in the repository at commit 8c742df.

## Ontario opioid deaths by quarter

Source file: data/processed/quarterly_on_ca.csv, rows where Substance = Opioids, Source = Deaths, Specific_Measure = Overall numbers, Region = Ontario, column Value_num. The data come from the Public Health Agency of Canada, Health Infobase, opioid and stimulant harms (https://health-infobase.canada.ca/substance-related-harms/opioids-stimulants/), downloaded 25 October 2026 (README.md, "Data").

Series drawn, Q1 2016 to Q1 2026 (41 quarters):
214, 218, 195, 240 (2016); 238, 311, 414, 302 (2017); 318, 336, 402, 457 (2018); 457, 481, 250, 377 (2019); 474, 631, 646, 733 (2020); 745, 737, 688, 710 (2021); 645, 594, 619, 673 (2022); 659, 691, 664, 631 (2023); 598, 652, 581, 436 (2024); 330, 327, 362, 398 (2025); 389 (2026 Q1).

Claims:
- "By 2021, more than 700 deaths a quarter": 2021 Q1 745, Q2 737, Q4 710 (Q3 688).
- "It stays near 600 to 700 for three years": 2022 Q1 to 2024 Q3 range 581 to 691.
- "436. Then 330.": 2024 Q4 436, 2025 Q1 330.
- "By then, deaths had already fallen to 330": 2025 Q1 (January to March 2025) is 330, the quarter that ends on the closing date.

Recent quarters are preliminary and are revised with each release (README.md, "Limitations").

## The models and the holdout

- Training period Q1 2016 to Q3 2024 (35 quarters); holdout Q4 2024 to Q1 2026 (6 quarters). README.md, "Method"; results/holdout_metrics.csv.
- "Every model I built made the same mistake": README.md, "Results": "Every model over-forecast the holdout". Excel FORECAST.ETS MAPE 84%, R ets() MAPE 58%, Power BI forecast "about 600 deaths a quarter for Q4 2024 to Q1 2026, the same over-forecast as the other tools" (README.md, "Power BI Report").
- "Close to 600 deaths a quarter": results/holdout_predictions.csv, opioid_deaths. ARIMA(0,1,0) predicts 581.0 in every holdout quarter. Holt (damped) predicts 592.7, 597.0, 601.1, 605.0, 608.8, 612.3. Seasonal naive predicts 631, 598, 652, 581, 631, 598. Power BI: about 600 (README.md line 42; this is the only source for the Power BI figure).
- "The best one missed by 207 deaths a quarter, on average": results/holdout_metrics.csv, opioid_deaths, ARIMA(0,1,0), MAE 207.3, MAPE 57.1, mean_error 207.3 (positive: over-forecast), pi95_coverage 50.0 (3 of 6 quarters inside the 95% interval).
- Seasonal naive MAE 241.5 (MAPE 66.3); Holt (damped) MAE 229.1 (MAPE 63.0). Shown as small tick labels only.

## Dated events (news search)

Source file: data/events.csv. README.md, "Results": the policy events come from Google News; "A search of Canadian news from June 2024 to June 2025 found no drug-supply change with an exact date before the drop".

- 20 August 2024: Ontario announces HART hubs and bans supervised consumption sites within 200 m of schools and child-care centres. Government of Ontario, https://news.ontario.ca/en/release/1004955/ontario-protecting-communities-and-supporting-addiction-recovery-with-new-treatment-hubs
- 2 January 2025: Ontario approves the move of nine supervised consumption sites to HART hubs. https://news.ontario.ca/en/release/1005531/ontario-approves-transition-of-nine-drug-injection-sites-into-treatment-hubs
- 31 March 2025: the health minister says the nine sites will close despite a court injunction. CBC News, https://www.cbc.ca/news/canada/toronto/consumption-sites-ontario-1.7498128 . README.md says the sites "were due to close at the end of March 2025". The film says "were set to close at the end of March 2025".

## Toronto drug checking

Source files: data/drug_checking_tranquilizers_monthly.csv and data/drug_checking_fentanyl_amount_monthly.csv. Values were read from the tooltips of Toronto's Drug Checking Service dashboard on Tableau Public on 25 November 2026 (https://public.tableau.com/app/profile/karen.mcdonald5803/viz/Newproposedwebsitevizs/DB-Noteworthydrugsinexpectedfentanylsamples). The service does not allow data download.

- "In October 2024, for the first time, more than half of the samples sold as fentanyl also contained a veterinary tranquilizer": 2024-10 any_tranq_found 120 of 236 expected-fentanyl samples = 50.8%, shown as 51%. Medetomidine 78 (33%), xylazine 52 (22%). Every earlier month in the file is below half (highest before: 2024-09, 53 of 136 = 39%).
- Quarter shares (computed from the monthly file): Q3 2024 = (33+27+53)/(146+170+136) = 113/452 = 25.0%; Q4 2024 = (120+121+58)/(236+270+191) = 299/697 = 42.9%. Same as README.md.
- March 2025: 142 of 187 = 75.9%, shown as 76%.
- "The median amount fell from 5% of a sample in August to 0.7% in November": fentanyl amount file, median_pct 2024-08 5.0, 2024-09 3.4, 2024-10 1.3, 2024-11 0.7. These medians include only samples where fentanyl was found, so part of the fall can come from a change to fentanyl analogues (README.md). Sample counts: 41 (Aug), 32 (Sep), 109 (Oct), 113 (Nov).
- Caveat spoken in the film: Toronto samples only, from people who chose to use the service; timing, not cause. README.md: "The supply change and the drop start in the same quarter, but this does not show that one caused the other."

## Ontario and Canada rates

Source file: results/ontario_vs_canada_rates.csv, Opioids, Deaths, crude rate per 100,000.
- 2024: Canada 16.2, Ontario 14.0. 2025: Canada 13.7, Ontario 8.7.
- Ontario change: (8.7 - 14.0) / 14.0 = -37.9%, shown as "down 38%". Canada: (13.7 - 16.2) / 16.2 = -15.4%, shown as "down 15%".
- Canada's totals include Ontario (README.md). Not spoken; shown as a small note.

## The forecast

Source file: results/forecasts.csv, opioid_deaths, variant "Level shift from 2024 Q4", ARIMA (0,1,0).
- "The model says 389 deaths a quarter": point forecast 389.0 in every quarter, 2026 Q2 to 2027 Q2.
- 95% interval: 2026 Q2 253.8 to 524.2 (shown 254 to 524); 2026 Q3 197.8 to 580.2; 2026 Q4 154.8 to 623.2; 2027 Q1 118.6 to 659.4; 2027 Q2 86.7 to 691.3 (spoken "87 to 691").
- 80% interval 2026 Q2 300.6 to 477.4 (drawn as the inner band).

## Dropped or not used

- No claim in the film says that any event caused the drop. Words used: "came at the same time as", "came before".
- The fluorofentanyl figures (81% to 15%) and the methylfentanyl figures in README.md are not used: they are not in a data file in the repository.
- CATIE's national figures (Ontario 15.4%, Canada 17.1% in 2024) are not used.
