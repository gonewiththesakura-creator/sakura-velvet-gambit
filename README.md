# sakura-velvet-gambit

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/gonewiththesakura-creator/sakura-velvet-gambit/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/gonewiththesakura-creator/sakura-velvet-gambit/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Velvet Gambit** is an original offline tabletop tactical trick-and-forge card duel built for make.fun's *Make the best card game* bounty (`$100 in USDC`).

### Highlights
- **4 Custom Geometric Suits**: Solis (Gold Sun), Chalice (Cerulean Tide), Briar (Crimson Thorn), and Nocturne (Violet Crescent), distinguished by both color and procedural SVG emblems.
- **Tactical Decisions Every Turn**: Read the Rival's face-up **Telegraphed Intent** card, align **Table Trump (+4/+5)** and **Synergy Chains**, and choose between **Forge Skill (`Q`)** to spend Ante crystals on card keywords (`TRUMP`, `ECHO`, `SIPHON`, `WARD`, `OVERTURN`) or **Bank Stakes** for `+1` Ante and `+2` bonus Prestige on trick wins.
- **3 AI Rivals & 3 Modes**: *Vesper of Brass*, *Sable of Briar*, and *Grandmaster Orin* across *Parlor Duel*, *Gauntlet Stakes*, and *Daily Seed*.
- **100% Offline**: Zero external network requests, procedural SVG card art, Canvas particle FX, and synthesized Web Audio sound effects.

## Run it

```sh
node serve.ts
```

Open `http://localhost:8080` in desktop Chrome. Use mouse clicks or keyboard shortcuts (`1`–`5` play card, `Q` toggle Forge/Bank, `R` new deal, `M` mute, `?` rules).

## Build Dossier

```sh
MAKEFUN_OUTPUT_DIR=./out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
