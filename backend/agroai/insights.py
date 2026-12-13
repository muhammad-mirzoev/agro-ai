"""The "harvest path": a score, a growth stage and badges computed from the farmer's saved plans.

Stateless: the plans live on the phone, the browser sends them, the numbers come back from here
(no calculation in the browser, see CLAUDE.md). A plan is the body that POST /farmer answered with."""

STAGES = ((75, "harvest"), (50, "growing"), (25, "sprout"), (0, "seed"))  # score -> stage id
WATER_GOAL_M3 = 5000        # water saved over all plans that earns the full 40 water points
MAX_PLANS = 50


def _best_water(result):
    """Most water any option of the plan saves compared with the farmer's own plan (m3, never below 0)."""
    return max([o.get("waterLeftM3") or 0 for o in result.get("options", [])] + [0])


def _rotated(plan):
    """True when the planned crop is not the one that grew here last season."""
    last = (plan.get("input") or {}).get("lastCrops") or []
    crop = (plan.get("input") or {}).get("plan")
    return bool(last and crop and crop != last[0])


def insights(plans):
    plans = [p for p in plans[:MAX_PLANS] if isinstance(p, dict) and isinstance(p.get("result"), dict)]
    fields = {round(p["result"].get("field", {}).get("lat", 0), 3) for p in plans}
    crops = {(p.get("input") or {}).get("plan") for p in plans} - {None}
    basins = {p["result"].get("field", {}).get("basin") for p in plans} - {None}
    water = round(sum(_best_water(p["result"]) for p in plans))
    rotated = sum(1 for p in plans if _rotated(p))

    points = {
        "fields": min(len(fields), 3) * 10,                 # up to 30: checked fields
        "crops": min(len(crops), 3) * 10,                   # up to 30: different crops looked at
        "water": round(min(water / WATER_GOAL_M3, 1) * 40) # up to 40: water the options could save
    }
    score = min(sum(points.values()), 100)
    badges = [b for b, ok in (
        ("firstPlan", len(plans) >= 1),
        ("threeFields", len(fields) >= 3),
        ("diverse", len(crops) >= 3),
        ("rotation", rotated >= 1),
        ("waterSaver", water >= 1000),
        ("basins", len(basins) >= 2),
    ) if ok]
    stage = next(name for floor, name in STAGES if score >= floor)
    # What to do next: the first thing that still gives points, as a code the frontend turns into text.
    if not plans:
        nxt = "firstPlan"
    elif len(fields) < 3:
        nxt = "moreFields"
    elif len(crops) < 3:
        nxt = "moreCrops"
    elif water < WATER_GOAL_M3:
        nxt = "saveWater"
    else:
        nxt = "done"
    return {"score": score, "stage": stage, "points": points, "badges": badges,
            "waterSavedM3": water, "plans": len(plans), "next": nxt}
