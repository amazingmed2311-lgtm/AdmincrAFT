# ScalpMaster Pro™ 🤖

A **prank** web app that masquerades as a slick "auto-checkout bot" for scalpers/resellers —
then pulls the rug with a **GOTCHA** reveal that shames the user for trying to hoard limited drops.

It's a fully working, dependency-free static site (HTML/CSS/vanilla JS). "It actually works" —
just not the way a scalper would hope.

## What it does

1. A convincing dark, neon SaaS landing page for a fake bot ("cop every drop before the humans wake up").
2. Live (fake) stats counters, a scrolling activity ticker, features/reviews/pricing.
3. A "checkout engine" console: paste a product URL, choose quantity + bot count + ruthlessness,
   and hit **DEPLOY BOTS**.
4. A fake hacker-style terminal streams deployment logs while a progress bar fills to 100%.
5. **GOTCHA** — a full-screen reveal with confetti and a personalized "scalper rap sheet"
   built from the user's own inputs, plus a gentle "be a nicer person" message.
6. "Repent" resets with good-karma vibes; "Try again anyway" loops back.

Nothing real happens: no bots, no proxies, no checkouts. It's a website.

## Run it

Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8080 --directory .
# then visit http://localhost:8080
```

## Files

- `index.html` — markup / page structure
- `styles.css` — dark neon cyberpunk styling
- `app.js` — ticker, stat counters, deploy sequence, gotcha reveal, confetti
