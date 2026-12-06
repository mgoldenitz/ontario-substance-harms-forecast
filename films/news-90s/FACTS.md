# Facts used in Film A (news-90s)

Every number on screen or in the voice comes from a file in this repository or a dated public source. No line says what caused the drop.

## Deaths (Public Health Agency of Canada, Health Infobase)

Source: https://health-infobase.canada.ca/substance-related-harms/opioids-stimulants/, downloaded 25 October 2026, processed into `data/processed/quarterly_on_ca.csv` (rows "Opioids, Deaths, Overall numbers, Ontario, By quarter, Number").

- Q3 2024: 581 opioid deaths in Ontario.
- Q4 2024: 436. Q1 2025: 330. Fall from Q3 2024 to Q1 2025: (581 - 330) / 581 = 43.2%, said as "43 percent".
- Q2 2025: 327. Q3 2025: 362. Q4 2025: 398. Q1 2026: 389 ("risen again, to 389 in early 2026").
- Yearly opioid death rate per 100,000 (`results/ontario_vs_canada_rates.csv`): Ontario 14.0 (2024) to 8.7 (2025), a 37.9% fall, said as "38 percent". Canada 16.2 to 13.7, a 15.4% fall, said as "15".

## Dated events (`data/events.csv`, found by the project's news search)

- 20 August 2024: Ontario announces HART hubs and bans supervised consumption sites within 200 m of schools and child-care centres. https://news.ontario.ca/en/release/1004955/ontario-protecting-communities-and-supporting-addiction-recovery-with-new-treatment-hubs
- 2 January 2025: Ontario approves the move of nine supervised consumption sites to HART hubs. https://news.ontario.ca/en/release/1005531/ontario-approves-transition-of-nine-drug-injection-sites-into-treatment-hubs
- 31 March 2025: the nine sites close, per CBC News. https://www.cbc.ca/news/canada/toronto/consumption-sites-ontario-1.7498128

## Toronto Drug Checking Service

Source: the service's Tableau Public dashboard, values read from tooltips on 25 November 2026. https://public.tableau.com/app/profile/karen.mcdonald5803/viz/Newproposedwebsitevizs/DB-Noteworthydrugsinexpectedfentanylsamples

- Expected-fentanyl samples with a veterinary tranquilizer (xylazine or medetomidine), `data/drug_checking_tranquilizers_monthly.csv`: August 2024 27 of 170 (16%), October 2024 120 of 236 (51%, "half"), March 2025 142 of 187 (76%).
- Median fentanyl amount in expected-fentanyl samples that held fentanyl, `data/drug_checking_fentanyl_amount_monthly.csv`: August 2024 5.0% (41 samples), November 2024 0.7% (113 samples).
- Limits said in the film: Toronto samples only, from people who chose to use the service. The fentanyl medians include only samples where fentanyl was found.

## Forecast (`results/forecasts.csv`, ARIMA(0,1,0), level shift from 2024 Q4)

- 389 opioid deaths a quarter from Q2 2026 to Q2 2027.
- 95% interval: 253.8 to 524.2 in Q2 2026, 86.7 to 691.3 in Q2 2027 (said as "87 to 691 by mid-2027").
