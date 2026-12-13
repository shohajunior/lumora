"""Charts for the Sayro pitch deck. Every number below is copied from PRODUCT.md / ROADMAP.md.
Run: python deck/make_charts.py  ->  deck/charts/*.png
"""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

OUT = Path(__file__).parent / "charts"
OUT.mkdir(exist_ok=True)

# ---- palette (validated categorical slots 1-4 + neutrals) ----
BLUE, ORANGE, AQUA, YELLOW = "#257de0", "#f47230", "#00b894", "#f2a600"
INK, MUTED, GRID, COST = "#191919", "#666666", "#e6e6e6", "#9c9c9c"
BRAND, BRAND_LIGHT = "#0B4F5C", "#DCEFF0"
GOOD, CRIT = "#0aac23", "#dc3c3d"

plt.rcParams.update({
    "font.family": "Arial",
    "font.size": 13,
    "text.color": INK,
    "axes.edgecolor": GRID,
    "axes.labelcolor": MUTED,
    "xtick.color": MUTED,
    "ytick.color": MUTED,
    "axes.spines.top": False,
    "axes.spines.right": False,
    "savefig.dpi": 200,
    "savefig.facecolor": "white",
})

# ---- PRODUCT.md §10: three-year model, UZS millions ----
YEARS = ["Year 1", "Year 2", "Year 3"]
REV = {
    "Subscriptions": [63, 294, 714],
    "Booking commission (8%)": [48, 480, 1800],
    "Promoted listings": [0, 48, 144],
    "Data reports": [0, 60, 180],
}
COSTS = [260, 1020, 2170]
TOTAL_REV = [111, 882, 2838]
PROFIT = [-149, -138, 668]
USD = {"rev": ["≈ $9k", "≈ $73k", "≈ $235k"], "profit": ["≈ −$12k", "≈ −$11k", "≈ +$55k"]}

# sanity: the model must add up exactly as PRODUCT.md states
for i in range(3):
    assert sum(v[i] for v in REV.values()) == TOTAL_REV[i], i
    assert TOTAL_REV[i] - COSTS[i] == PROFIT[i], i


def note(fig, text):
    fig.text(0.01, 0.015, text, fontsize=9.5, color=MUTED, ha="left", va="bottom")


# ------------------------------------------------------------------ 1. TAM / SAM / SOM
def tam_sam_som():
    fig, ax = plt.subplots(figsize=(12, 5.4))
    ax.set_xlim(0, 12)
    ax.set_ylim(0.9, 5.9)
    ax.axis("off")
    layers = [
        ("TAM", "25.8 M", "domestic leisure trips / year, Uzbekistan",
         "Source: stat.uz, Tourism & Recreation 2025", 11.8, "#0B4F5C", "white"),
        ("SAM", "≈ 1.7 M", "Tashkent-city family trips / year to Bostanliq (≈ UZS 1.7 T ≈ $140 M spend)",
         "10 M visits (UzA) × 60% from Tashkent (ASSUMPTION) ÷ 3.5 per family (derived); UZS 1.0 M/trip (ASSUMPTION)",
         10.2, "#2C8C99", "white"),
        ("SOM", "≈ 43 k", "families using Sayro in Year 3 (≈ 150 k MAU) = ≈ 2.5% of SAM",
         "ASSUMPTION: 150 k MAU ÷ 3.5 per family; ≈ 4.7% of Tashkent households",
         8.6, "#DCEFF0", INK),
    ]
    y = 4.35
    for name, big, desc, src, w, fc, tc in layers:
        x0 = 0.1
        ax.add_patch(FancyBboxPatch((x0, y), w, 1.45, boxstyle="round,pad=0,rounding_size=0.12",
                                    fc=fc, ec="none"))
        ax.text(x0 + 0.3, y + 1.0, name, fontsize=14, fontweight="bold", color=tc, va="center")
        ax.text(x0 + 1.35, y + 1.0, big, fontsize=24, fontweight="bold", color=tc, va="center")
        sub = MUTED if tc == INK else "#e8f4f5"
        ax.text(x0 + 0.3, y + 0.52, desc, fontsize=11.5, color=tc, va="center")
        ax.text(x0 + 0.3, y + 0.2, src, fontsize=9, color=sub, va="center")
        y -= 1.65
    note(fig, "Not to scale: layers use different units (trips → family trips → families). "
              "Bostanliq figures count visits, not unique people.")
    fig.savefig(OUT / "tam_sam_som.png", bbox_inches="tight")
    plt.close(fig)


# ------------------------------------------------------------------ 2. revenue vs costs
def revenue_profit():
    fig, ax = plt.subplots(figsize=(12, 6.2))
    colors = [BLUE, ORANGE, AQUA, YELLOW]
    w = 0.34
    xs = range(3)
    bottoms = [0, 0, 0]
    for (name, vals), c in zip(REV.items(), colors):
        ax.bar([x - w / 2 - 0.02 for x in xs], vals, w, bottom=bottoms, color=c, label=name,
               edgecolor="white", linewidth=1.5)
        bottoms = [b + v for b, v in zip(bottoms, vals)]
    ax.bar([x + w / 2 + 0.02 for x in xs], COSTS, w, color=COST, label="Total costs",
           edgecolor="white", linewidth=1.5)
    for x in xs:
        ax.text(x - w / 2 - 0.02, TOTAL_REV[x] + 40, f"{TOTAL_REV[x]:,} M\n{USD['rev'][x]}",
                ha="center", va="bottom", fontsize=11.5, color=INK)
        ax.text(x + w / 2 + 0.02, COSTS[x] + 40, f"{COSTS[x]:,} M", ha="center", va="bottom",
                fontsize=11.5, color=MUTED)
        good = PROFIT[x] > 0
        ax.text(x, -420, f"{'Profit' if good else 'Loss'}: {PROFIT[x]:+,} M UZS".replace("-", "−") + f"  ({USD['profit'][x]})",
                ha="center", va="center", fontsize=12.5, fontweight="bold",
                color=GOOD if good else CRIT)
    ax.set_xticks(list(xs), YEARS)
    ax.tick_params(axis="x", length=0, pad=8, labelsize=13)
    ax.set_ylim(-560, 3300)
    ax.set_yticks([0, 1000, 2000, 3000], ["0", "1,000", "2,000", "3,000"])
    ax.set_ylabel("UZS millions")
    ax.yaxis.grid(True, color=GRID, linewidth=0.8)
    ax.set_axisbelow(True)
    ax.spines["bottom"].set_position(("data", 0))
    ax.legend(loc="upper left", frameon=False, fontsize=11)
    ax.set_title("Revenue by stream vs costs (left bar = revenue, right bar = costs)",
                 fontsize=14, loc="left", color=INK, pad=12)
    note(fig, "All figures conservative ASSUMPTIONS (PRODUCT.md §10). FX 1 USD ≈ 12,100 UZS (HBR.uz). "
              "Peak cumulative loss ≈ UZS 287 M ≈ $24k. Downside: half the bookings → Y3 ≈ −UZS 230 M.")
    fig.savefig(OUT / "revenue_profit.png", bbox_inches="tight")
    plt.close(fig)


# ------------------------------------------------------------------ 3. KPI tiles
def kpis():
    tiles = [
        ("150", "verified reviews\nper week", "ASSUMPTION: ≈ 10 / venue\n/ month on 60 venues"),
        ("15,000", "monthly active\ntravellers", "Model: MAU,\nend of Year 1"),
        ("60 / 15", "venues listed\n/ paying", "Model: Year 1"),
        ("< 5%", "fake reviews\nreaching public", "Tracked; refund claims\nupheld < 3% of bookings"),
        ("70%", "venues with a visitor\nphoto ≤ 7 days old", "Photo freshness"),
    ]
    fig, ax = plt.subplots(figsize=(13, 4.2))
    ax.set_xlim(0, 13)
    ax.set_ylim(0, 4.2)
    ax.axis("off")
    tw, gap = 2.42, 0.17
    for i, (big, label, src) in enumerate(tiles):
        x = 0.05 + i * (tw + gap)
        ax.add_patch(FancyBboxPatch((x, 0.45), tw, 3.3, boxstyle="round,pad=0,rounding_size=0.12",
                                    fc=BRAND_LIGHT, ec="none"))
        ax.text(x + 0.2, 3.0, big, fontsize=28, fontweight="bold", color=BRAND, va="center")
        ax.text(x + 0.2, 1.95, label, fontsize=12.5, color=INK, va="center", linespacing=1.3)
        ax.text(x + 0.2, 0.95, src, fontsize=9.5, color=MUTED, va="center", linespacing=1.3)
    ax.text(0.05, 4.05, "KPI targets at Month 12", fontsize=15, fontweight="bold", va="center")
    fig.savefig(OUT / "kpis.png", bbox_inches="tight")
    plt.close(fig)


# ------------------------------------------------------------------ 4. roadmap
def roadmap():
    phases = [
        ("MVP", "M0–3", 0, 3, "Verified-visit reviews (QR + GPS + photo), 30 Bostanliq places",
         "Exit: 30 venues, 500 verified reviews*"),
        ("Live & trust", "M4–9", 3, 9, "Live status, crowd, weather, Play Integrity, Reality Gap v1, first paid badges",
         "Exit: 60 venues, 15 paying, 5k MAU"),
        ("Booking & assistant", "M10–18", 9, 18, "Booking with guarantee, AI trip assistant, venue dashboard",
         "Exit: 120 venues, 400 bookings/yr run-rate"),
        ("New regions", "M18–36", 18, 36, "Samarkand, Bukhara, Fergana",
         "Exit: 400 venues, 4 regions"),
        ("Neighbours", "Year 3+", 36, 44, "Almaty mountains, Issyk-Kul",
         "1 pilot city each"),
    ]
    colors = ["#0B4F5C", "#1B6F7C", "#2C8C99", "#5AAAB4", "#8DC6CC"]
    fig, ax = plt.subplots(figsize=(16, 4.9))
    n = len(phases)
    for i, (name, label, s, e, what, goal) in enumerate(phases):
        y = n - 1 - i
        ax.barh(y, e - s, left=s, height=0.72, color=colors[i], edgecolor="white", linewidth=2)
        dark = i < 3
        ax.text(s + 0.4, y, f"{name}\n{label}", va="center", fontsize=12.5, fontweight="bold",
                color="white" if dark else INK)
        tx = e + 0.6 if e < 30 else s - 0.6
        ha = "left" if e < 30 else "right"
        ax.text(tx, y + 0.15, what, va="center", ha=ha, fontsize=13.5, color=INK)
        ax.text(tx, y - 0.2, goal, va="center", ha=ha, fontsize=12.5, color=MUTED)
    ax.set_xlim(0, 44)
    ax.set_ylim(-0.6, n - 0.4)
    ax.set_yticks([])
    ax.set_xticks([0, 3, 9, 12, 18, 24, 36], ["Month 0", "3", "9", "12", "18", "24", "36"], fontsize=13)
    ax.spines["left"].set_visible(False)
    ax.xaxis.grid(True, color=GRID, linewidth=0.8)
    ax.set_axisbelow(True)
    note(fig, "*500 verified reviews is an ASSUMPTION. Neighbours (KZ, KG): drawn after Month 36; pilots subject to local partner and legal review.")
    fig.savefig(OUT / "roadmap.png", bbox_inches="tight")
    plt.close(fig)


if __name__ == "__main__":
    tam_sam_som()
    revenue_profit()
    kpis()
    roadmap()
    print("charts ->", OUT)
