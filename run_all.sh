#!/usr/bin/env bash
# Run every analysis script in order from the repository root. Use Git Bash on Windows.
set -euo pipefail
cd "$(dirname "$0")"

python scripts/01_load_and_profile.py
python scripts/02_holdout_and_forecast.py
python scripts/03_ontario_vs_canada.py
python scripts/04_build_excel.py

if command -v Rscript >/dev/null 2>&1; then
  Rscript scripts/05_forecast.R
else
  echo "Rscript not found: skipping script 05 (R forecasts)" >&2
fi

python scripts/06_powerbi_export.py
python scripts/07_event_timeline.py
python scripts/08_rolling_origin.py
