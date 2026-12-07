import datetime

import numpy as np
import pandas as pd

from data_helpers import parse_counts, quarter_period


def test_parse_counts_removes_thousands_separators():
    values = pd.Series(["1,234", "7", "0"])
    assert parse_counts(values).tolist() == [1234.0, 7.0, 0.0]


def test_parse_counts_turns_suppressed_cells_into_nan():
    values = pd.Series(["Suppr.", "12", ""])
    result = parse_counts(values)
    assert np.isnan(result.iloc[0])
    assert np.isnan(result.iloc[2])
    assert result.iloc[1] == 12.0


def test_quarter_period_accepts_label_with_space():
    assert quarter_period("2016 Q1") == pd.Period("2016Q1", freq="Q")


def test_quarter_period_start_date_matches_quarter_first_day():
    # 06_powerbi_export.py relies on this start date for the Power BI quarter_start column
    assert quarter_period("2024 Q4").start_time.date() == datetime.date(2024, 10, 1)
