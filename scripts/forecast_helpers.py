"""Shared forecast helpers: the seasonal naive baseline and two error measures."""
import numpy as np


def seasonal_naive(train, h):
    """Forecast h quarters by repeating the last four observed quarters."""
    last_year = np.asarray(train, dtype=float)[-4:]
    return np.array([last_year[i % 4] for i in range(h)])


def mae(actual, pred):
    return float(np.mean(np.abs(actual - pred)))


def mape(actual, pred):
    return float(np.mean(np.abs((actual - pred) / actual)) * 100)
