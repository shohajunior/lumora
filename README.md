<div align="center">

# 🏔️ Sayro

### Know before you go · *Borishdan oldin biling*

**Honest, live information about Tashkent-region resorts, built only from verified visits.**
*Tashrif bo'lmasa, fikr yo'q.* No visit, no review.

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-sayro.pages.dev-0ea5e9?style=for-the-badge)](https://sayro.pages.dev)
[![Lumora × Samsung](https://img.shields.io/badge/🏆_Lumora_×_Samsung-IT_Case_Competition_2026-1428A0?style=for-the-badge)](#)
[![Case C](https://img.shields.io/badge/📁_Case_C-Trusted_Recreation_Information-16a34a?style=for-the-badge)](#)

![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-F38020?style=flat-square&logo=cloudflare&logoColor=white)
![D1](https://img.shields.io/badge/D1_SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini_AI-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)

</div>

---

## 📑 Contents

- [The problem](#-the-problem)
- [Meet Nodira](#-meet-nodira)
- [Our solution](#-our-solution)
- [Reality Gap: our new feature](#-reality-gap-our-new-feature)
- [How a visit is verified](#-how-a-visit-is-verified)
- [User journey](#️-user-journey)
- [Market](#-market)
- [Competition](#-competition)
- [Business model](#-business-model)
- [Goals for year one](#-goals-for-year-one)
- [Roadmap](#️-roadmap)
- [Risks & how we handle them](#️-risks--how-we-handle-them)
- [Prototype](#-prototype)
- [Team](#-team)

---

## 😤 The problem

> *"Suratda boshqa, borganda boshqa."* It looks one way in the photo and another way when you arrive.

Every weekend, thousands of Tashkent families drive 1–2 hours to **Charvak, Chimgan, Amirsoy and Bo'stonliq**, but before leaving they can't answer simple questions:

- 🏊 **Is the pool actually open today?**
- 👥 **How crowded is it right now?**
- 📸 **When was that photo taken: last week or five years ago?**
- 🛣️ **Is the road OK? Is there parking?**

Today's options are ads, Instagram pages run by the venue itself, and Telegram chats full of unverifiable opinions.

| 📉 The numbers | |
|---|---|
| **2.7M** | fake reviews caught by Tripadvisor in a single year, **54%** of them written to boost ratings |
| **12M** | visits to Bo'stonliq in a year, **4×** more than the area's capacity |
| **14×** | growth in Bo'stonliq visits in five years (850k → 12M) |

*Sources: Tripadvisor Transparency Report 2025 (2024 data); Tashkent Region Khokimiyat, Spot.uz (05.08.2025); stat.uz; president.uz; UzA.*

---

## 👩 Meet Nodira

<table>
<tr>
<td width="90" align="center">👩‍👧‍👦</td>
<td>

**Nodira, 36, mother of two, Tashkent.**
She has one free weekend and a limited budget. Last time, the "resort with a heated pool" from Instagram had a closed pool and a crowd of 500 people. Her kids were disappointed, and the trip was wasted.

**What she needs:** to know *before* she drives, from people who were actually there *this week*.

</td>
</tr>
</table>

---

## 💡 Our solution

**Sayro shows today's real state of a resort**, and only people who were physically there can review it.

| | Feature | What it does |
|---|---|---|
| 🛡️ | **Trust Score** (*Ishonch bahosi*) | A 0–10 score calculated **only from verified visits**. Venues can't buy it or edit it. |
| 📊 | **Reality Gap** (*Haqiqat farqi*) | Shows, as a %, how far the venue's ads are from what guests photographed this week |
| 🔴 | **Live status** | Crowd level, pool, road, water, restaurant, parking, plus live weather (Open-Meteo) |
| 📍 | **Verified check-in** | Venue QR plate + GPS + live in-app photo. **One visit = one review** |
| 🤖 | **AI trip assistant** | Ask in plain Uzbek, like *"bolalar uchun basseynli, odam kam joy"*, and it searches real venue data |
| ✅ | **Guaranteed booking** | If the place is materially different from its photos, a refund request opens automatically |
| ⚖️ | **Compare** | Put venues side by side: trust, gap, crowd, price |

> 🎯 **Mission:** families should choose a place by **evidence**, not by advertising.

---

## ✨ Reality Gap: our new feature

Nobody in the market does this. Others *rate* places; Sayro **checks whether the ad is true**.

```
 0% ───────────────── 12% ─────────────────────────── 62% ──────── 100%
 ad is accurate     "Pool open, room            "Pool is not       a completely
                     looks like photo"           like the ad"       different place
```

**How it works**

1. 🏨 The venue uploads its advertising photos
2. 📸 Verified guests take live photos during their visit this week
3. 🧮 Sayro compares the two and shows the difference as a %
4. 💸 If the gap is large, a refund request opens on guaranteed bookings
5. 👤 **A human makes the final decision** on every refund and block

> AI-based automatic photo comparison is planned for the next phase (see Roadmap).

---

## 🔐 How a visit is verified

A review is only accepted when **all three** layers pass:

| Layer | Check | Stops |
|---|---|---|
| 🔳 **QR plate** | Guest scans the QR shown at the venue's reception | Reviews written from home |
| 📍 **GPS** | Location is checked **only at check-in** | Fake "I was there" claims |
| 📷 **Live photo** | Photo taken inside the app, not uploaded from the gallery | Old or stolen photos |

🔒 **Privacy:** location is used only at the moment of check-in, never tracked in the background.

🤝 **Venue refuses to place a QR?** It still gets listed. Guests verify with GPS + live photo; the venue just doesn't get the verified badge.

---

## 🗺️ User journey

```mermaid
flowchart LR
    A[👩 Nodira asks the AI<br/>in plain Uzbek] --> B[🔍 Sees Trust Score,<br/>Reality Gap, live status]
    B --> C[✅ Books with<br/>guarantee]
    C --> D[📍 Arrives & checks in<br/>QR + GPS + photo]
    D --> E[✍️ Leaves one<br/>verified review]
    E --> F[📊 Trust Score &<br/>Reality Gap update]
    F --> B
```

Every verified visit makes the data fresher for the next family. **The more people use Sayro, the more honest it gets.**

---

## 📈 Market

We start where the pain is biggest: **Tashkent families going to Bo'stonliq.**

| | Size | Meaning |
|---|---|---|
| 🌍 **TAM** | **25.8M trips/year** | Domestic leisure trips in Uzbekistan |
| 🎯 **SAM** | **~1.7M trips/year** | Tashkent families travelling to Bo'stonliq* |
| 🚀 **SOM** | **~43k families** (~150k MAU) | Sayro users by year 3 |

*\*Estimate: 10M visits × 60% from Tashkent ÷ 3.5 people per family.*

**First users:** 20 venues and 3 family Telegram groups, already identified.

---

## 🥊 Competition

> Others sell places or rate them. **We verify them.**

| | **Sayro** | Bronla.uz | Telegram / Instagram | Google Maps |
|---|:---:|:---:|:---:|:---:|
| Visit verified on site | ✅ | ❔ | ❌ | ❌ |
| Pool & crowd status, right now | ✅ | ❌ | ❌ | 👥 crowd only |
| Ad compared to reality | ✅ | ❌ | ❌ | ❌ |
| Refund if it doesn't match | ✅ | ⚠️ limited | ❌ | ❌ |
| Online booking | ✅ | ✅ | 💬 via chat | ⚠️ partial |

**Google tells you how crowded a place is. Sayro tells you whether it's worth going.**

---

## 💰 Business model

**Free for families. Venues pay.**

| Who | What | Price |
|---|---|---|
| 👨‍👩‍👧 Families | Everything | **0 UZS, always** |
| 🏨 Venues | Verified page + badge | **350k UZS / month** |
| 🎟️ Venues | Guaranteed booking | **8% commission**, charged only after the guest arrives |
| 🏛️ Tourism offices | Regional analytics reports | **60M UZS / year** |

### 📊 Projected revenue

| | Year 1 | Year 2 | Year 3 |
|---|---|---|---|
| Paying venues | 15 | 70 | 170 |
| Revenue | **111M UZS** | **882M UZS** | **2.8B UZS** |
| Profit | −149M | −138M | **+668M UZS** |

*Projection assumes an average booking of 1.5M UZS.*

> 🧭 **Rule we never break:** paying **never** changes a venue's Trust Score. Promoted listings are always clearly labelled.

---

## 🎯 Goals for year one

| Metric | Target |
|---|---|
| ✍️ Verified reviews | **150 / week** |
| 👥 Monthly users | **15,000** |
| 🏨 Venues (total / paying) | **60 / 15** |
| 🚫 Fake reviews | **< 5%** |
| 📸 Venue photos newer than 7 days | **70%** |

---

## 🛣️ Roadmap

**One district first, then all of Uzbekistan.**

| When | Venues | Milestone |
|---|---|---|
| ✅ **Dec 2026** | demo | Working prototype: Trust Score, Reality Gap, live status, AI assistant, demo booking |
| 🏔️ **Mar 2027** | **30** | Bo'stonliq launch, on-site QR plates and Trust Score |
| 🤖 **Sep 2027** | **60** | Live status at scale + AI photo comparison for Reality Gap |
| 🎟️ **Jun 2028** | **120** | Fully working guaranteed booking + AI assistant |
| 🌏 **End of 2029** | **400** | Samarkand, Bukhara, Fergana, then neighbouring countries |

Phase 2 also includes **OneID / MyID** sign-in for even stronger identity checks.

---

## ⚠️ Risks & how we handle them

| Risk | Our answer |
|---|---|
| 🤖 **Fake reviews** | Location check + live photo + one visit = one review |
| 📭 **Little data at the start** | Our team visits and fills in the first 30 venues ourselves |
| 🙅 **Venue owner refuses** | Guest reviews still work with GPS + photo, just no badge |
| 🧠 **AI makes a mistake** | Refunds and blocks are always decided by a human |
| 🔒 **Privacy concerns** | Location is taken only at check-in, never tracked |

---

## 🧪 Prototype

🌐 **Live:** [sayro.pages.dev](https://sayro.pages.dev)

| Screen | What you'll see |
|---|---|
| 🏠 **Landing** | The idea, the problem, and how Sayro works |
| 📋 **Places** | All venues with Trust Score and Reality Gap |
| 🏨 **Venue page** | Live status chips, weather, ad vs. today, verified reviews |
| ⚖️ **Compare** | Venues side by side |
| 🔳 **QR check-in** | The visit and review flow guests use on site |
| 🤖 **AI assistant** | Chat in Uzbek, answered with real venue data |
| ✅ **Booking** | Guaranteed booking in demo mode (no money charged) |

**Built with:** React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui · Cloudflare Workers · Cloudflare D1 · Google Gemini (tool calling) · i18next · Open-Meteo

*Demo uses sample data. The venues shown are not real businesses.*

---

## 👥 Team

| | Name | Role |
|---|---|---|
| 🎨 | **Otabek Jo'rayev** | Pitch & Design |
| 💻 | **Azizbek Xusnitdinov** | Frontend |
| ⚙️ | **Shohjahon Turg'unov** | Backend |
| 🔬 | **Muhammadali Botirov** | Research |

---

<div align="center">

### 🏔️ Sayro

**Built in one day at the Lumora × Samsung IT Case Competition**
📍 Ground Zero, Tashkent 🇺🇿 · December 13, 2026

*Maqsadimiz: har bir oila borishdan oldin bilsin.*
**Our goal: every family should know before they go.**

</div>
