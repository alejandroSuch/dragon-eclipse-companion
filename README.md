# Dragon Eclipse Companion

An unofficial, fan-made companion app for the **Dragon Eclipse** board game.

## What is this?

Dragon Eclipse Companion is a digital tracking tool designed to complement your physical gameplay — not replace it. It lives on your phone or tablet while you play, so you can focus on the game instead of managing counters and tokens.

### What it tracks

- **Mystlings** — roster, health, elemental crystals, and active party
- **Resources** — persistent silver & essence, scenario tokens (A/B, universal, damage, burn), and custom tokens you name yourself
- **Status effects** — multi-part progress tracking for scenario statuses
- **Enemy deck** — card draw sequence, special ability slot alert, and fatigue handling
- **Exploration tree** — branching script navigation with notes per node
- **Inventory** — items with quantity and equipment slots
- **Combat history** — full log of past battles with results and notes

### Key features

- Works **offline** after the first load — installable on iOS and Android (PWA)
- **Dark mode** by default, with a light mode toggle
- Available in **7 languages**: English, Spanish, German, French, Italian, Polish, and Czech
- **Export / import** your save as a JSON file — no account required, your data stays on your device
- No ads, no tracking, no backend

## Disclaimer & respect for the creators

This app is an **unofficial fan project** with no affiliation to [Awaken Realms](https://awakenrealms.com), the creators of Dragon Eclipse. It was built out of genuine love for the game and a desire to streamline the play experience.

All game content, mechanics, and intellectual property belong to Awaken Realms. This tool contains no game rules, no card text, no artwork, and no proprietary content of any kind — it is purely a tracker for information players already manage during a session.

If you enjoy Dragon Eclipse, please support Awaken Realms by purchasing the official game.

## For players

This app was made by a fan, for fans. I hope it saves you a few minutes of setup each session and lets you stay immersed in the world of Dragon Eclipse. If something doesn't work the way you expect, or you have ideas for improvements, feel free to [open an issue](https://github.com/alejandroSuch/dragon-eclipse-companion/issues).

Enjoy your campaign. 🐉

---

## Running locally

```bash
npm install
npm run dev         # development server at http://localhost:3000
npm run build       # production build
npm run preview     # preview production build
npm test            # run tests
npm run typecheck   # TypeScript type check
npm run lint        # ESLint
```

**Tech:** React 18 · TypeScript · Vite · TailwindCSS · Zustand · Framer Motion · Vitest

## Support

If this app saves you time at the table, you can [buy me a coffee](https://buymeacoffee.com/alejandrosuch). No pressure — the app will always be free and open-source.

## License

[MIT](./LICENSE) — feel free to adapt this for other games.
