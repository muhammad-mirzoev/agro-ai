"""Market: machines, buyers, prices, profit, support, season plan."""
import pytest
from fastapi.testclient import TestClient

from agroai import main, market


@pytest.fixture
def api():
    return TestClient(main.app)


def test_machines_prefer_the_fields_basin_and_filter_by_kind(api):
    res = api.get("/market/machines?basin=chuy").json()["machines"]
    assert res[0]["basin"] == "chuy" and {m["kind"] for m in api.get("/market/machines?kind=combine").json()["machines"]} == {"combine"}
    assert api.get("/market/machines?kind=rocket").status_code == 422


def test_machines_carry_a_quote_for_the_area(api):
    first = api.get("/market/machines?kind=tractor&ha=13").json()["machines"][0]
    assert first["quote"]["totalSom"] == first["quote"]["days"] * first["somPerDay"]
    assert api.get("/market/machines").json()["machines"][0]["quote"] is None


def test_rent_quote_rounds_days_up(api):
    quote = api.post("/market/rent-quote", json={"machineId": "mtz82", "areaHa": 13}).json()
    assert quote["days"] == 3 and quote["totalSom"] == 3 * 6500
    assert api.post("/market/rent-quote", json={"machineId": "nope", "areaHa": 1}).json()["code"] == "no_machine"
    assert api.post("/market/rent-quote", json={"machineId": "mtz82", "areaHa": -1}).status_code == 422


def test_buyers_rank_by_income_and_small_lots_go_last(api):
    out = api.get("/market/buyers?crop=wheat&tons=15&basin=talas").json()
    assert out["priceKnown"] and out["bestId"] and out["offers"][0]["enough"]
    assert all(o["enough"] for o in out["offers"] if o["minTons"] <= 15)
    assert [o for o in out["offers"] if not o["enough"]][0]["minTons"] > 15


def test_unknown_price_is_null_not_invented(api):
    out = api.get("/market/buyers?crop=alfalfa&tons=5").json()
    assert out["priceKnown"] is False and out["offers"] == [] and out["market"] is None
    assert api.get("/market/profit?crop=alfalfa&ha=2").json()["priceKnown"] is False


def test_profit_matches_the_price_file(api):
    out = api.get("/market/profit?crop=wheat&ha=10").json()
    p = market.engine.PRICES["wheat"]
    assert out["revenueSom"][0] == round(p["yield_t_ha"][0] * 1000 * p["price_som_kg"][0] * 10)
    assert out["marginSom"][0] == out["revenueSom"][0] - out["costTotalSom"] and out["costsAreEstimates"]


def test_support_marks_programs_that_fit_the_size(api):
    out = api.get("/market/support?role=farmer&ha=30").json()["programs"]
    assert {p["id"]: p["fits"] for p in out}["startFarmer"] is False and out[0]["fits"]


def test_season_has_five_ordered_stages_and_a_total(api):
    out = api.post("/season", json={"crop": "wheat", "areaHa": 12, "sowing": {"earliest": "04-05", "latest": "04-25"}}).json()
    assert [s["id"] for s in out["stages"]] == ["soil", "sowing", "care", "harvest", "sale"]
    assert out["stages"][1]["from"] == "04-05" and out["rentTotalSom"] == sum(s["rentSom"] for s in out["stages"])
    assert api.post("/season", json={"crop": "beans", "areaHa": 12, "sowing": None}).json()["code"] == "data_missing"
    winter = api.post("/season", json={"crop": "wheat", "areaHa": 12, "sowing": None}).json()   # winter crop: usual autumn window, flagged
    assert winter["assumedSowing"] and winter["stages"][1]["from"] == "09-20" and winter["stages"][3]["from"].startswith("07")
