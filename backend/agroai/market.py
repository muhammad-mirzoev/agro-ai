"""The market: machines to rent, buyers of grain, prices, goods, profit and the stage-by-stage season plan.

Listings come from data/market.json and are demo examples (the file says so). Crop prices and yields come from
data/prices.json, which is sourced; a crop without a price gets null, never a made-up number."""
import json
import math

from . import engine

DATA = json.loads((engine.DATA / "market.json").read_text(encoding="utf-8"))
MACHINES, BUYERS, GOODS, COSTS, SUPPORT = DATA["machines"], DATA["buyers"], DATA["goods"], DATA["costsSomHa"], DATA["support"]
KINDS = ("tractor", "seeder", "sprayer", "combine", "truck")
CATS = ("seeds", "fertilizer", "protection", "feed", "parts", "drip")


def _near_first(items, basin):
    """Listings of the field's own river basin come first; the rest keep their order."""
    return sorted(items, key=lambda i: i["basin"] != basin) if basin else list(items)


def machines(basin=None, kind=None, area_ha=None):
    """Machines to rent, the field's own basin first; with `area_ha` each one carries the quote for that area."""
    items = [{**m, "quote": rent_quote(m["id"], area_ha) if area_ha else None} for m in MACHINES if not kind or m["kind"] == kind]
    return {"demo": True, "machines": _near_first(sorted(items, key=lambda m: m["somPerDay"]), basin)}


def rent_quote(machine_id, area_ha=None, days=None):
    m = next((m for m in MACHINES if m["id"] == machine_id), None)
    if not m:
        return None
    if m["haPerDay"] and area_ha:
        days = max(1, math.ceil(area_ha / m["haPerDay"]))   # whole days: nobody rents a machine for 0.4 of a day
    days = days or 1
    return {"machineId": m["id"], "days": days, "areaHa": area_ha, "somPerDay": m["somPerDay"], "totalSom": days * m["somPerDay"],
            "perHaSom": round(days * m["somPerDay"] / area_ha) if area_ha else None, "demo": True}


def prices():
    return {"prices": engine.PRICES}


def buyers(crop, tons, basin=None):
    price = engine.PRICES.get(crop)
    if not price:
        return {"crop": crop, "priceKnown": False, "market": None, "offers": [], "demo": True}
    low, high = price["price_som_kg"]
    offers = []
    for b in (b for b in BUYERS if crop in b["crops"]):
        lo, hi = round(low * b["factor"], 1), round(high * b["factor"], 1)
        ok = tons >= b["minTons"]
        offers.append({**{k: b[k] for k in ("id", "type", "name", "basin", "minTons", "payDays", "pickup")},
                       "somKg": [lo, hi], "enough": ok, "incomeSom": [round(lo * tons * 1000), round(hi * tons * 1000)]})
    offers.sort(key=lambda o: (not o["enough"], -o["incomeSom"][1]))
    best = [o for o in offers if o["enough"]][:1]
    return {"crop": crop, "tons": tons, "priceKnown": True, "market": {"somKg": [low, high], "region": price["region"], "date": price["date"]},
            "offers": _near_first_offers(offers, basin), "bestId": best[0]["id"] if best else None, "demo": True}


def _near_first_offers(offers, basin):
    return offers if not basin else sorted(offers, key=lambda o: (not o["enough"], o["basin"] != basin, -o["incomeSom"][1]))


def goods(cat=None, crop=None, basin=None):
    items = [g for g in GOODS if (not cat or g["cat"] == cat) and (not crop or g["crop"] in (crop, None))]
    return {"demo": True, "goods": _near_first(items, basin)}


def profit(crop, area_ha):
    """Revenue range (yield x price, low and high ends), costs per group and the margin. Costs are demo estimates."""
    p, cost = engine.PRICES.get(crop), COSTS.get(crop)
    if not p or not cost:
        return {"crop": crop, "priceKnown": False}
    revenue = [round(p["yield_t_ha"][0] * 1000 * p["price_som_kg"][0] * area_ha), round(p["yield_t_ha"][1] * 1000 * p["price_som_kg"][1] * area_ha)]
    costs = {k: round(v * area_ha) for k, v in cost.items()}
    total = sum(costs.values())
    margin = [revenue[0] - total, revenue[1] - total]
    return {"crop": crop, "areaHa": area_ha, "priceKnown": True, "revenueSom": revenue, "costsSom": costs, "costTotalSom": total,
            "marginSom": margin, "roiPct": [round(m / total * 100) for m in margin], "costsAreEstimates": True}


def support(area_ha, role):
    out = []
    for p in SUPPORT:
        if role in p["who"]:
            out.append({"id": p["id"], "needs": p["needs"], "fits": p["maxHa"] is None or area_ha is None or area_ha <= p["maxHa"], "maxHa": p["maxHa"]})
    return {"programs": sorted(out, key=lambda p: not p["fits"])}


# --- the season, stage by stage

STAGES = (  # id, machine kind, starts (days from the sowing start), length (days); None = set from the harvest date
    ("soil", "tractor", -14, 12),
    ("sowing", "seeder", 0, None),
    ("care", "sprayer", 25, None),
    ("harvest", "combine", None, 14),
    ("sale", "truck", None, 30),
)


def _doy(md):
    month, day = int(md[:2]), int(md[3:])
    return (engine.date(2027, month, day) - engine.date(2027, 1, 1)).days + 1


def season(crop_id, area_ha, sowing):
    """Dates and machine needs from the crop's days to harvest and its sowing window (the answer of POST /farmer)."""
    crop = engine.CROPS.get(crop_id)
    assumed = False
    if crop and crop["winter"] and not (sowing and sowing.get("earliest")):
        sowing, assumed = {"earliest": "09-20", "latest": "10-10"}, True   # winter crops are sown in autumn: a usual window, flagged
    if not crop or not sowing or not sowing.get("earliest"):
        return None
    start = _doy(sowing["earliest"])
    end = _doy(sowing["latest"]) if sowing.get("latest") else start + 14
    harvest = 365 + 190 if assumed else start + int(crop["days"] or 120)   # winter crops are cut in early July of the next year
    rows = []
    for sid, kind, offset, length in STAGES:
        if sid == "sowing":
            a, b = start, max(end, start + 3)
        elif sid == "care":
            a, b = start + offset, harvest - 15
        elif sid == "harvest":
            a, b = harvest, harvest + length
        elif sid == "sale":
            a, b = harvest + 7, harvest + 7 + length
        else:
            a, b = start + offset, start + offset + length
        cheapest = min((m for m in MACHINES if m["kind"] == kind), key=lambda m: m["somPerDay"], default=None)
        quote = rent_quote(cheapest["id"], area_ha) if cheapest else None
        rows.append({"id": sid, "from": engine.month_day(a), "to": engine.month_day(b), "nextYear": b > 365, "machine": kind,
                     "cheapestMachineId": cheapest and cheapest["id"], "rentSom": quote and quote["totalSom"], "days": quote and quote["days"]})
    return {"crop": crop_id, "areaHa": area_ha, "assumedSowing": assumed, "stages": rows, "rentTotalSom": sum(r["rentSom"] or 0 for r in rows), "demo": True}
