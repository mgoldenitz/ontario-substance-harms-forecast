import numpy as np
import pandas as pd
import pytest

from forecast_helpers import mae, mape, seasonal_naive


def test_seasonal_naive_repeats_last_four_quarters():
    train = np.array([10.0, 20.0, 30.0, 40.0, 50.0, 60.0])
    assert seasonal_naive(train, 6).tolist() == [30.0, 40.0, 50.0, 60.0, 30.0, 40.0]


def test_seasonal_naive_accepts_a_pandas_series():
    train = pd.Series([1.0, 2.0, 3.0, 4.0])
    assert seasonal_naive(train, 2).tolist() == [1.0, 2.0]


def test_mae_is_mean_of_absolute_errors():
    actual = np.array([1.0, 2.0, 3.0])
    pred = np.array([2.0, 2.0, 5.0])
    assert mae(actual, pred) == pytest.approx(1.0)


def test_mape_is_mean_percentage_error():
    actual = np.array([100.0, 200.0])
    pred = np.array([110.0, 180.0])
    assert mape(actual, pred) == pytest.approx(10.0)
