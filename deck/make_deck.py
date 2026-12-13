"""Draft Sayro deck (python-pptx). Content = deck/slides.md. Styling is a draft for Otabek.
Run: python deck/make_charts.py && python deck/make_deck.py  ->  deck/Sayro.pptx
Grey dashed boxes = screenshot placeholders: replace with real app screenshots.
"""
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.dml import MSO_LINE_DASH_STYLE
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt

HERE = Path(__file__).parent
CH = HERE / "charts"
SC = HERE / "screens"  # real app screenshots (local build, demo data)

DARK = RGBColor(0x0B, 0x4F, 0x5C)
MID = RGBColor(0x2C, 0x8C, 0x99)
LIGHT = RGBColor(0xDC, 0xEF, 0xF0)
INK = RGBColor(0x19, 0x19, 0x19)
MUTED = RGBColor(0x66, 0x66, 0x66)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
GOOD = RGBColor(0x0A, 0xAC, 0x23)
CRIT = RGBColor(0xDC, 0x3C, 0x3D)
PH_FILL = RGBColor(0xF2, 0xF2, 0xF2)
PH_LINE = RGBColor(0x9C, 0x9C, 0x9C)
FONT = "Calibri"

prs = Presentation()
prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
BLANK = prs.slide_layouts[6]
W, H = 13.333, 7.5


def bg(slide, color):
    f = slide.background.fill
    f.solid()
    f.fore_color.rgb = color


def text(slide, x, y, w, h, runs, size=18, color=INK, bold=False, align=PP_ALIGN.LEFT,
         anchor=MSO_ANCHOR.TOP, name=None):
    """runs: str, or list of paragraphs; a paragraph is str or list of (text, {opts})."""
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    if name:
        tb.name = name
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    for m in ("margin_left", "margin_right", "margin_top", "margin_bottom"):
        setattr(tf, m, 0)
    paras = [runs] if isinstance(runs, str) else runs
    for i, para in enumerate(paras):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        p.space_after = Pt(size * 0.45)
        parts = [(para, {})] if isinstance(para, str) else para
        for t, o in parts:
            r = p.add_run()
            r.text = t
            r.font.name = FONT
            r.font.size = Pt(o.get("size", size))
            r.font.bold = o.get("bold", bold)
            r.font.italic = o.get("italic", False)
            r.font.color.rgb = o.get("color", color)
    return tb


def title(slide, t, dark=False):
    text(slide, 0.6, 0.45, 12.1, 0.9, t, size=36, bold=True, color=WHITE if dark else DARK,
         name="Title")


def task_tag(slide, t, dark=False):
    text(slide, 9.7, 0.12, 3.1, 0.3, t, size=11, color=LIGHT if dark else MUTED,
         align=PP_ALIGN.RIGHT, name="Task tag")


def footnote(slide, t, dark=False):
    text(slide, 0.6, 6.85, 12.1, 0.5, t, size=10, color=LIGHT if dark else MUTED, name="Source")


def box(slide, x, y, w, h, fill, radius=0.08, name=None):
    s = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    s.adjustments[0] = radius
    s.fill.solid()
    s.fill.fore_color.rgb = fill
    s.line.fill.background()
    s.shadow.inherit = False
    if name:
        s.name = name
    return s


def placeholder(slide, x, y, w, h, label):
    s = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    s.adjustments[0] = 0.06
    s.fill.solid()
    s.fill.fore_color.rgb = PH_FILL
    s.line.color.rgb = PH_LINE
    s.line.width = Pt(1.25)
    s.line.dash_style = MSO_LINE_DASH_STYLE.DASH
    s.shadow.inherit = False
    s.name = "PLACEHOLDER " + label.replace("\n", " ")
    tf = s.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = label
    r.font.name, r.font.size, r.font.color.rgb = FONT, Pt(12), MUTED
    return s


def picture(slide, path, x, y, w=None, h=None):
    kw = {}
    if w:
        kw["width"] = Inches(w)
    if h:
        kw["height"] = Inches(h)
    return slide.shapes.add_picture(str(path), Inches(x), Inches(y), **kw)


def notes(slide, t):
    slide.notes_slide.notes_text_frame.text = t


def new(dark=False):
    s = prs.slides.add_slide(BLANK)
    bg(s, DARK if dark else WHITE)
    return s


# 1 ---------------------------------------------------------------- story
s = new(dark=True)
task_tag(s, "Story · Task 1", dark=True)
placeholder(s, 7.2, 0.6, 5.5, 5.9, "PHOTO: mismatched room +\nclosed pool\n(label: illustration)")
text(s, 0.6, 0.9, 6.2, 2.6, [
    "Nodira picked a Charvak resort from Instagram.",
    "The room didn't match. The pool was closed.",
], size=30, color=WHITE, bold=True)
text(s, 0.6, 3.9, 6.2, 1.4, "25.8 M", size=80, bold=True, color=WHITE)
text(s, 0.6, 5.35, 6.2, 0.8, "leisure trips a year in Uzbekistan. Same gamble.", size=20, color=LIGHT)
footnote(s, "Source: stat.uz, Development of Tourism & Recreation 2025 (domestic leisure trips).", dark=True)
notes(s, "0:00. Meet Nodira. She's 36, a mother of two. On her last trip she spent three hours in "
         "Instagram and Telegram groups, picked a resort at Charvak and drove an hour with the kids. "
         "The room didn't match the photos and the pool was closed. Her weekend, and her money, gone. "
         "And she had no way to know which reviews were real.")

# 2 ---------------------------------------------------------------- mission
s = new(dark=True)
task_tag(s, "Task 1 · Mission & vision", dark=True)
text(s, 0.6, 1.0, 7.2, 1.3, "Sayro", size=72, bold=True, color=WHITE)
text(s, 0.6, 2.3, 7.2, 0.6, [[("Know before you go.", {"italic": True})]], size=26, color=LIGHT)
text(s, 0.6, 3.4, 7.0, 3.0, [
    [("Mission  ", {"bold": True, "color": LIGHT}),
     ("Give every Uzbek family proof, not ads, about a place before they travel there.", {})],
    [("Vision  ", {"bold": True, "color": LIGHT}),
     ("The trust layer for recreation across Central Asia.", {})],
], size=22, color=WHITE)
picture(s, SC / "home.png", 9.2, 0.6, h=6.2)
footnote(s, "Sayro: from Uzbek “sayr”, a trip or outing. Mobile-first web app: opens from any link, no install.", dark=True)
notes(s, "Mission and vision, one breath. Logo + tagline. Name from 'sayr'.")

# 3 ---------------------------------------------------------------- value for 3 sides
s = new()
task_tag(s, "Task 1 · Value proposition")
title(s, "One app, three sides win")
cols = [
    ("Travellers", "free", "Verified reviews, today's photos, refund guarantee",
     "Decide in 3 minutes, no ruined weekend"),
    ("Honest venues", "pay", "Verified badge, proof they match their photos",
     "More direct bookings, fair competition"),
    ("Tourism bodies", "pay", "Anonymised crowd and satisfaction data",
     "Better planning, fewer overloaded roads"),
]
for i, (who, pay, gives, result) in enumerate(cols):
    x = 0.6 + i * 4.1
    box(s, x, 1.7, 3.8, 4.7, LIGHT, name=f"Card {who}")
    placeholder(s, x + 0.3, 1.95, 0.9, 0.9, "icon")
    text(s, x + 1.4, 2.05, 2.3, 0.8, [[(who, {"bold": True}), (f"\n{pay}", {"size": 14, "color": MUTED})]],
         size=22, color=DARK)
    text(s, x + 0.3, 3.2, 3.2, 1.6, gives, size=18)
    text(s, x + 0.3, 5.1, 3.2, 1.0, result, size=15, color=MUTED)
footnote(s, "Who uses / who pays: travellers free; venues pay (badge, commission, promoted slot); "
            "tourism bodies pay for data reports. (PRODUCT.md §3)")
notes(s, "0:20. That's why we built Sayro, from the Uzbek sayr. A web app where every review is "
         "from a verified visit, every venue shows today's photos and crowd, and every place has a Trust Score.")

# 4 ---------------------------------------------------------------- market
s = new()
task_tag(s, "Task 2 · Market")
title(s, "1.7 M family trips a year, one district")
picture(s, CH / "tam_sam_som.png", 0.6, 1.5, w=9.3)
text(s, 10.25, 1.7, 2.5, 4.6, [
    [("12 M", {"bold": True, "size": 36, "color": DARK})],
    "visitors to Bostanliq in 2024",
    [("4×", {"bold": True, "size": 36, "color": DARK})],
    "what the area can handle (hokimiyat)",
], size=15, color=INK)
footnote(s, "Sources: stat.uz 2025; UzA (10–12 M Bostanliq visits/yr); president.uz 6 Dec 2024 (12 M); "
            "Spot.uz 5 Aug 2025 (4×); toshstat.uz / stat.uz SIAT (3.5 per household, derived). "
            "Visits, not unique people.")
notes(s, "Our market: about 1.7 million family trips a year to Bostanliq from Tashkent, based on official "
         "statistics. 60% Tashkent share and UZS 1.0 M per trip are ASSUMPTIONS. We aim for 43,000 families in Year 3.")

# 5 ---------------------------------------------------------------- alternatives
s = new()
task_tag(s, "Task 2 · Alternatives")
title(s, "Nobody proves the visit or shows today")
rows = [
    ("Telegram travel groups", "Anyone can post; planted “reviews”"),
    ("Instagram", "Paid or edited; nothing proves the photo is current"),
    ("Google / Yandex Maps", "Reviews without proof of visit; no live status"),
    ("2GIS", "Weak photo freshness and review authenticity"),
    ("Global OTAs (Booking.com…)", "Thin coverage of mountain guesthouses; no daily conditions"),
    ("Local OTAs / tour operators", "Sell packages, not independent verification"),
]
hdr = ["", "Proof of visit", "Today's status", "Guarantee"]
tbl = s.shapes.add_table(len(rows) + 2, 4, Inches(0.6), Inches(1.55), Inches(12.1), Inches(4.9)).table
for c, wdt in enumerate([5.8, 2.1, 2.1, 2.1]):
    tbl.columns[c].width = Inches(wdt)
allrows = [("", "")] + rows + [("Sayro", "Verified visits + today's reality + refund guarantee")]
for r, (name, gap) in enumerate(allrows):
    sayro = name == "Sayro"
    vals = hdr if r == 0 else [name + ("" if sayro else f"\n{gap}"), *(["✓"] * 3 if sayro else ["–"] * 3)]
    for c, v in enumerate(vals):
        cell = tbl.cell(r, c)
        cell.fill.solid()
        cell.fill.fore_color.rgb = DARK if sayro else (LIGHT if r == 0 else WHITE)
        tf = cell.text_frame
        tf.text = ""
        lines = v.split("\n")
        p = tf.paragraphs[0]
        p.alignment = PP_ALIGN.LEFT if c == 0 else PP_ALIGN.CENTER
        run = p.add_run()
        run.text = lines[0]
        run.font.name, run.font.size, run.font.bold = FONT, Pt(16), (r == 0 or c == 0 or sayro)
        run.font.color.rgb = WHITE if sayro else (GOOD if v == "✓" else INK)
        if len(lines) > 1:
            run2 = p.add_run()
            run2.text = "  " + lines[1]
            run2.font.name, run2.font.size, run2.font.color.rgb = FONT, Pt(12), MUTED
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
footnote(s, "General characteristics of each channel; we did not audit these products. (PRODUCT.md §11)")
notes(s, "If asked about Google: Google tells you how busy it is; Sayro tells you if it's worth it, "
         "and every review is from a verified visit. We can still use Google crowd data as one input.")

# 6 ---------------------------------------------------------------- first 20 venues
s = new()
task_tag(s, "Task 2 · Go-to-market")
title(s, "First 20 venues, all in Bostanliq")
placeholder(s, 0.6, 1.55, 6.3, 5.0, "MAP: Bostanliq district\nCharvak · Chimgan · Amirsoy · Beldersay\n20 pins (illustrative)")
stats = [("10", "resorts / guesthouses\n(Charvak shore, Chimgan, Amirsoy)"),
         ("5", "cafés on the Charvak road"),
         ("5", "family guesthouses\n(250 new planned in 2025, UzA)")]
for i, (n, lbl) in enumerate(stats):
    y = 1.6 + i * 1.15
    text(s, 7.3, y, 1.2, 1.0, n, size=44, bold=True, color=DARK)
    text(s, 8.5, y + 0.12, 4.2, 1.0, lbl, size=15)
box(s, 7.3, 5.1, 5.4, 1.45, LIGHT, name="Offer card")
text(s, 7.55, 5.25, 5.0, 1.2, [[("Free badge for 3 months. ", {"bold": True}),
                                 ("Every QR at reception is an acquisition channel.", {})]], size=16, color=DARK)
footnote(s, "ASSUMPTIONS: pitch ~80 venues, 1 in 4 says yes; first 300 visits seeded by the team on 6 weekends; "
            "3 Telegram family-travel communities (not contacted yet).")
notes(s, "Team visits on weekends, 15-minute onboarding, we set up the QR page. Users: Telegram communities, "
         "team networks, Verified Explorer badge.")

# 7 ---------------------------------------------------------------- killer flow
s = new()
task_tag(s, "Task 4 · Prototype & killer flow (25 pts)")
title(s, "Nodira's weekend, in six taps")
steps = ["1 Search", "2 Compare trust", "3 Live crowd", "4 Book with\nguarantee", "5 Verified\nreview", "6 Next family"]
pw, gap = 1.85, 0.2
for i, st in enumerate(steps):
    x = 0.6 + i * (pw + gap)
    shot = ["assistant.png", "compare.png", "venue.png", "book.png", "visit.png", "reviews.png"][i]
    picture(s, SC / shot, x + 0.02, 1.55, h=3.9)
    text(s, x, 5.6, pw, 0.8, st, size=15, bold=True, color=DARK, align=PP_ALIGN.CENTER)
box(s, 11.25, 0.48, 1.45, 0.4, CRIT, radius=0.3, name="Live badge")
text(s, 11.25, 0.48, 1.45, 0.4, "LIVE DEMO", size=13, bold=True, color=WHITE, align=PP_ALIGN.CENTER,
     anchor=MSO_ANCHOR.MIDDLE)
footnote(s, "Demo data: “Charvak Lakeview Resort” is an illustrative demo entry, not a real business; "
            "reviews and photos are seeded samples. Backup: 60-s video (deck/backup_video_script.md).")
notes(s, "0:40. Watch. Nodira asks: 'Weekend at Charvak, two kids, not crowded, under 1.5 million.' Two places: "
         "one has a Reality Gap of 12, one 62. She books with a guarantee: if the place is materially different "
         "from its photos, she gets a refund. At the venue she taps 'I'm here'. In this hall GPS is far from "
         "Charvak, so it shows a labelled demo visit. DO NOT post a review live: it changes 8.6 and 12.")

# 8 ---------------------------------------------------------------- reality gap + assistant
s = new()
task_tag(s, "Task 6 · New feature")
title(s, "Reality Gap: the ad vs this week")
picture(s, SC / "ad_vs_today.png", 0.6, 1.5, h=5.1)
for i, (score, lbl, col) in enumerate([("12", "Matches", GOOD), ("62", "Major gap", CRIT)]):
    y = 1.6 + i * 1.15
    box(s, 4.25, y, 2.55, 0.95, col, name=f"Gap {score}")
    text(s, 4.45, y, 2.3, 0.95, [[(score, {"bold": True, "size": 32}), (f"  {lbl}", {"size": 16})]],
         color=WHITE, anchor=MSO_ANCHOR.MIDDLE)
text(s, 4.25, 4.1, 2.55, 2.2, "“Visitors report a wide gap between the ad and this week.”",
     size=15, color=MUTED)
text(s, 7.1, 1.55, 5.6, 1.9, [
    "0 = matches, 100 = totally different.",
    "A major gap triggers the refund review.",
], size=20, bold=True, color=DARK)
picture(s, SC / "assistant_reply.png", 7.1, 3.4, h=3.0)
text(s, 10.15, 3.5, 2.6, 2.8, "Ask Sayro reads our database and never books without a tap.", size=16, color=MUTED)
footnote(s, "Bands 0–15 Matches · 16–35 Some differences · 36+ Major gap. Weights room 30%, pool 25%, "
            "facilities 20%, view 15%, food 10% (ASSUMPTION). Refund: major gap + ≥ 3 verified visits in 48 h "
            "+ guest claim → human review. 12 / 62 = demo data (app screen).")
notes(s, "Our new feature: the Reality Gap, the difference between a venue's ads and what visitors report this "
         "week. The user sees both. In the prototype the numbers are demo data; AI photo comparison is the next step. "
         "Ask Sayro reads our database. Do not call it an LLM or Gemini. Do not point at a photo and say the pool "
         "is closed.")

# 9 ---------------------------------------------------------------- verification
s = new()
task_tag(s, "Task 4 / 6 · Trust")
title(s, "No visit, no review")
layers = [("1", "Rotating QR", "Changes every 30 s at reception", "Stops: never-there reviews"),
          ("2", "Location", "GPS ~300 m + Play Integrity", "Stops: fake-GPS apps"),
          ("3", "Live photo", "Taken on the spot with the phone camera", "Stops: stock photos")]
for i, (n, name, how, stops) in enumerate(layers):
    x = 0.6 + i * 3.0
    box(s, x, 1.6, 2.75, 3.3, LIGHT, name=f"Layer {n}")
    text(s, x + 0.25, 1.8, 2.3, 0.8, n, size=40, bold=True, color=MID)
    text(s, x + 0.25, 2.7, 2.3, 0.5, name, size=20, bold=True, color=DARK)
    text(s, x + 0.25, 3.25, 2.3, 0.9, how, size=15)
    text(s, x + 0.25, 4.2, 2.3, 0.6, stops, size=13, color=MUTED)
box(s, 0.6, 5.15, 8.75, 1.35, DARK, name="Trust firewall")
text(s, 0.85, 5.15, 8.3, 1.35, [[("Trust firewall: ", {"bold": True}),
                                  ("venues can't pay to change their Trust Score.", {})]],
     size=19, color=WHITE, anchor=MSO_ANCHOR.MIDDLE)
picture(s, SC / "visit.png", 9.75, 1.6, h=4.9)
footnote(s, "Prototype today: GPS check + phone photo + visit token. Rotating QR and Play Integrity are next. "
            "Trust Score 0–10. "
            "GPS radius ~300 m is an ASSUMPTION.")
notes(s, "Q&A: a fake visitor has to physically be there; then anomaly checks (bursts, same devices, links to "
         "owners). Caught = public badge loss. Goal: fraud costs more than honesty.")

# 10 --------------------------------------------------------------- business model
s = new()
task_tag(s, "Task 3 · Business model")
title(s, "Travellers free. Venues pay. Never for score")
cards = [("UZS 0", "Travellers", "always free"),
         ("≈ $29/mo", "Verified badge", "UZS 350 k blended\n(200 k Basic, 500 k Pro)"),
         ("8%", "Guaranteed bookings", "of booking value"),
         ("UZS 400 k", "Promoted slot / mo", "labelled “Sponsored”,\nnever affects score"),
         ("UZS 60 M", "Data report / yr", "tourism bodies,\nfrom Year 2")]
cw, cg = 2.28, 0.175
for i, (big, what, sub) in enumerate(cards):
    x = 0.6 + i * (cw + cg)
    box(s, x, 1.7, cw, 4.4, DARK if i == 0 else LIGHT, name=f"Price {what}")
    c1 = WHITE if i == 0 else DARK
    text(s, x + 0.2, 1.95, cw - 0.4, 1.0, big, size=30, bold=True, color=c1)
    text(s, x + 0.2, 3.25, cw - 0.4, 0.8, what, size=17, bold=True, color=WHITE if i == 0 else INK)
    text(s, x + 0.2, 4.2, cw - 0.4, 1.6, sub, size=14, color=LIGHT if i == 0 else MUTED)
footnote(s, "All prices ASSUMPTIONS, to validate in venue interviews. UZS 350 k ≈ 3% of Tashkent monthly wage "
            "UZS 12.3 M (HBR.uz). FX 1 USD ≈ 12,100 UZS (HBR.uz, 10 Dec 2026).")
notes(s, "1:15. Travellers pay nothing. Venues pay about 29 dollars a month for a verified badge, plus 8% on "
         "bookings. Never for score or ranking.")

# 11 --------------------------------------------------------------- financials + KPIs
s = new()
task_tag(s, "Task 3 · Financials & KPIs")
title(s, "Profitable in Year 3")
picture(s, CH / "revenue_profit.png", 0.6, 1.3, h=3.75)
text(s, 8.2, 1.5, 4.5, 3.4, [
    [("UZS 111 M → 882 M → 2.8 B", {"bold": True, "color": DARK, "size": 22})],
    "revenue, Years 1–3",
    [("+668 M", {"bold": True, "color": GOOD, "size": 22}), (" profit in Year 3", {})],
    [("Downside: ", {"bold": True}), ("half the bookings → Year 3 ≈ −UZS 230 M; we slow hiring.", {})],
], size=15)
text(s, 0.6, 5.12, 6, 0.3, "KPI targets at Month 12", size=13, bold=True, color=MUTED)
kpi = [("150", "verified reviews / week*"), ("15,000", "monthly active travellers"),
       ("60 / 15", "venues listed / paying"), ("< 5%", "fake reviews reaching public"),
       ("70%", "venues with visitor photo ≤ 7 days")]
for i, (big, lbl) in enumerate(kpi):
    x = 0.6 + i * (2.28 + 0.175)
    box(s, x, 5.45, 2.28, 1.3, LIGHT, name=f"KPI {lbl}")
    text(s, x + 0.18, 5.52, 2.0, 0.6, big, size=26, bold=True, color=DARK)
    text(s, x + 0.18, 6.15, 2.0, 0.55, lbl, size=12, color=INK)
footnote(s, "All figures conservative ASSUMPTIONS (PRODUCT.md §10). *150/week = ASSUMPTION (≈ 10 per venue/month "
            "on 60 venues). Refund claims upheld < 3% of bookings. Commission = 63% of Year-3 revenue.")
notes(s, "1:40. Year 3 revenue: 2.8 billion soums, profit break-even in Year 3. Y1 60 venues / 15 paying, "
         "15k MAU, 400 bookings; Y3 400 / 170, 150k MAU, 15,000 bookings.")

# 12 --------------------------------------------------------------- roadmap, risks, ask
s = new()
task_tag(s, "Task 5 · Roadmap & risks")
title(s, "Bostanliq first, then Central Asia")
picture(s, CH / "roadmap.png", 0.6, 1.25, w=12.1)
risks = [("Fake reviews", "verified visits only"), ("Cold start", "seed 30 places, free badge"),
         ("Venue pushback", "right of reply, no pay-to-hide"), ("Privacy", "coordinates deleted, faces blurred"),
         ("AI errors", "human review on money & bans")]
rw, rg = 2.28, 0.175
for i, (risk, fix) in enumerate(risks):
    x = 0.6 + i * (rw + rg)
    box(s, x, 5.05, rw, 1.1, LIGHT, name=f"Risk {risk}")
    text(s, x + 0.15, 5.12, rw - 0.3, 1.0, [[(risk, {"bold": True, "color": DARK})], fix], size=13)
box(s, 0.6, 6.3, 12.1, 0.55, DARK, name="Ask bar")
text(s, 0.85, 6.3, 11.6, 0.55, [[("Ask: ≈ $24 k ", {"bold": True}),
                                  ("(peak cumulative loss ≈ UZS 287 M) to break-even in Year 3.   ", {}),
                                  ("Sayro: know before you go.", {"bold": True, "italic": True})]],
     size=16, color=WHITE, anchor=MSO_ANCHOR.MIDDLE)
notes(s, "1:40–1:55. We need about 24 thousand dollars to get there: grants, pre-seed or an accelerator prize. "
         "First 20 venues in Bostanliq, then Samarkand and beyond. Close: Sayro: know before you go.")

out = HERE / "Sayro.pptx"
prs.save(out)
print("saved", out, len(prs.slides), "slides")
