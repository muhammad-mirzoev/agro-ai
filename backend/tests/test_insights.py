"""The harvest path: score, stage and badges from saved plans."""
from agroai.insights import insights


def plan(lat, crop, last, water):
    return {"input": {"plan": crop, "lastCrops": last},
            "result": {"field": {"lat": lat, "basin": "talas"}, "options": [{"waterLeftM3": 0}, {"waterLeftM3": water}]}}


def test_empty_start_is_a_seed():
    out = insights([])
    assert (out["score"], out["stage"], out["next"], out["badges"]) == (0, "seed", "firstPlan", [])


def test_points_and_badges_grow_with_plans():
    plans = [plan(42.1, "beans", ["wheat"], 1500), plan(42.2, "maize", ["maize"], 2000), plan(42.3, "potato", ["beans"], 2000)]
    out = insights(plans)
    assert out["points"] == {"fields": 30, "crops": 30, "water": 40}
    assert out["score"] == 100 and out["stage"] == "harvest" and out["next"] == "done"
    assert {"firstPlan", "threeFields", "diverse", "rotation", "waterSaver"} <= set(out["badges"])


def test_bad_items_are_skipped_and_score_is_capped():
    out = insights([{"nope": 1}, "x", plan(42.1, "beans", [], 10**9)])
    assert out["plans"] == 1 and out["points"]["water"] == 40 and out["score"] <= 100
