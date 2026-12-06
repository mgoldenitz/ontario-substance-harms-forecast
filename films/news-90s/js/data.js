// Real series used on screen. Sources and file paths are in FACTS.md.

// Ontario opioid deaths by quarter (data/processed/quarterly_on_ca.csv).
export const QUARTERS = [
  ['Q1 23', 659], ['Q2 23', 691], ['Q3 23', 664], ['Q4 23', 631],
  ['Q1 24', 598], ['Q2 24', 652], ['Q3 24', 581], ['Q4 24', 436],
  ['Q1 25', 330], ['Q2 25', 327], ['Q3 25', 362], ['Q4 25', 398],
  ['Q1 26', 389],
];
// Index of Q3 2024, Q4 2024 and Q1 2025 (the drop quarters).
export const DROP = [6, 7, 8];

// Yearly opioid death rate per 100,000 (results/ontario_vs_canada_rates.csv).
export const RATES = { on: [14.0, 8.7], ca: [16.2, 13.7] };

// Toronto Drug Checking Service, expected-fentanyl samples.
// Share with a veterinary tranquilizer (found / samples).
export const TRANQ = [
  ['AUG', 27, 170], ['SEP', 53, 136], ['OCT', 120, 236], ['NOV', 121, 270],
  ['DEC', 58, 191], ['JAN', 71, 223], ['FEB', 147, 223], ['MAR', 142, 187],
];
// Median fentanyl amount (%) in samples that held fentanyl.
export const FENT = [
  ['JUL', 4.4], ['AUG', 5.0], ['SEP', 3.4], ['OCT', 1.3], ['NOV', 0.7], ['DEC', 1.3],
];

// Forecast (results/forecasts.csv, ARIMA(0,1,0), level shift from 2024 Q4).
export const FC = [
  ['Q2 26', 389, 253.8, 524.2], ['Q3 26', 389, 197.8, 580.2], ['Q4 26', 389, 154.8, 623.2],
  ['Q1 27', 389, 118.6, 659.4], ['Q2 27', 389, 86.7, 691.3],
];

// Dated events (data/events.csv). m is months from 1 Aug 2024.
export const EVENTS = [
  { m: 0.63, date: '20 AUG 2024', head: 'HUBS ANNOUNCED', sub: 'SITES BANNED NEAR SCHOOLS' },
  { m: 2.5, date: 'OCT 2024', head: 'TRANQUILIZER IN HALF', sub: 'OF EXPECTED FENTANYL SAMPLES' },
  { m: 5.03, date: '2 JAN 2025', head: '9 SITES TO BECOME HUBS', sub: 'APPROVED BY ONTARIO' },
  { m: 7.97, date: '31 MAR 2025', head: '9 SITES CLOSE', sub: 'PER CBC NEWS' },
];
