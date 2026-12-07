"""Parsing helpers for the Health Infobase CSV and its quarter labels."""
import pandas as pd


def parse_counts(values):
    """Turn Value cells such as "1,234" into numbers. Suppressed cells such as "Suppr." become NaN."""
    return pd.to_numeric(values.str.replace(",", "", regex=False), errors="coerce")


def quarter_period(label):
    """Turn a label such as "2016 Q1" into a quarterly pandas Period."""
    return pd.Period(label.replace(" ", ""), freq="Q")
