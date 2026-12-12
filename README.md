# 30 Years in Power

A president simulator: design your leader, found a 730 km² nation on an invented planet, and rule it for 30 years.

## Run it

```bash
npm install
npm run dev
```

## What you can do

- **Office**: the compulsory monthly papers, one at a time (war, border and plot problems join them)
- **Run Country**: budget, taxes, and optional spending across 12 ministries
- **Politics**: cabinet, parliament bills and votes, chief of staff
- **War & Alliances**: summit talks with another president, or a month-by-month war
- **Rankings** and **World Map** (flat or globe)
- **Capital**: a city that grows with your services, plus 8 multi-year national projects
- **Legacy**: 20 achievements and a picture of your reign to save or share
- Press conferences, world events twice a year, three difficulty levels and generated music

## Speech judge (optional)

Copy `.env.example` to `.env.local` and put your Gemini key after `GEMINI_API_KEY=`, then restart. Without a key, speeches are scored offline by keywords.

## Where things are

- **Every question the president is asked**, plus the 12 citizen sabotage moves: [content/DECISIONS.md](content/DECISIONS.md)
- To edit questions: change `content/source/*.txt`, then `npm run content && npm run docs`
- Ministries, programmes and bills: `src/data/government.ts`
- To regenerate the world map: `npm run world`
- Checks: `npm test` and `npm run check`
- Game name: `GAME_NAME` in `src/lib/constants.ts`
- Testing shortcuts (dev only): add `?debug=1` to the address

Flag icons are from game-icons.net (CC BY 3.0). All nations and leaders are invented. Saves stay on the player's device.
