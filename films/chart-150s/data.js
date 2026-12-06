// Every number here is checked in FACTS.md. Index i counts quarters: i = 0 is Q1 2016, i = 40 is Q1 2026.

// Ontario opioid deaths per quarter, Q1 2016 to Q1 2026 (Health Infobase).
export const DEATHS = [214, 218, 195, 240, 238, 311, 414, 302, 318, 336, 402, 457, 457, 481, 250, 377,
  474, 631, 646, 733, 745, 737, 688, 710, 645, 594, 619, 673, 659, 691, 664, 631, 598, 652, 581, 436,
  330, 327, 362, 398, 389];
export const TRAIN_END = 34;            // Q3 2024, the last quarter the models saw

// Holdout predictions for Q4 2024 to Q1 2026 (i = 35 to 40), results/holdout_predictions.csv.
export const GHOSTS = [
  { id: 'arima', name: 'ARIMA', v: [581, 581, 581, 581, 581, 581] },
  { id: 'holt', name: 'Holt', v: [592.7, 597.0, 601.1, 605.0, 608.8, 612.3] },
  { id: 'snaive', name: 'seasonal naive', v: [631, 598, 652, 581, 631, 598] },
];
export const MISS = 207.3;              // ARIMA mean absolute error (best model)

// A calendar date as a quarter index (the dot of a quarter sits in its middle month).
export const dateI = (y, m, d = 15) => (y - 2016) * 4 + (m - 1 + (d - 1) / 30) / 3 - 0.5;
export const monthI = (y, m) => dateI(y, m, 16);

// Dated events from the news search (data/events.csv).
export const PINS = [
  { id: 'pin1', i: dateI(2024, 8, 20), date: '20 Aug 2024', what: 'treatment hubs; sites banned near schools', src: 'news.ontario.ca' },
  { id: 'pin2', i: dateI(2025, 1, 2), date: '2 Jan 2025', what: '9 sites to become hubs', src: 'news.ontario.ca' },
  { id: 'pin3', i: dateI(2025, 3, 31), date: '31 Mar 2025', what: 'the 9 sites close', src: 'CBC News' },
];

// Toronto Drug Checking Service, expected-fentanyl samples with any tranquilizer, % by month, Oct 2023 to Jun 2025.
export const TRANQ = [8.2, 1.9, 14.3, 18.5, 24.2, 27.8, 38.0, 37.2, 31.0, 22.6, 15.9, 39.0,
  50.8, 44.8, 30.4, 31.8, 65.9, 75.9, 62.1, 72.2, 64.6];
export const TRANQ_START = [2023, 10];
export const OCT = 12;                  // index of October 2024 in TRANQ (50.8%, shown as 51%)

// Median fentanyl amount where fentanyl was found, % of sample, Jul 2024 to Jun 2025.
export const FENT = [4.4, 5.0, 3.4, 1.3, 0.7, 1.3, 2.0, 1.6, 1.4, 0.6, 1.0, 0.4];
export const FENT_START = [2024, 7];

// Deaths per 100,000 people, 2024 and 2025 (results/ontario_vs_canada_rates.csv).
export const RATES = { on: [14.0, 8.7], ca: [16.2, 13.7] };

// Forecast, Q2 2026 to Q2 2027 (i = 41 to 45), level shift from 2024 Q4, ARIMA(0,1,0).
export const FC = 389;
export const PI80 = [[300.6, 477.4], [264.0, 514.0], [235.9, 542.1], [212.2, 565.8], [191.3, 586.7]];
export const PI95 = [[253.8, 524.2], [197.8, 580.2], [154.8, 623.2], [118.6, 659.4], [86.7, 691.3]];

// Add months to [year, month].
export const addM = ([y, m], k) => { const n = y * 12 + m - 1 + k; return [Math.floor(n / 12), n % 12 + 1]; };
