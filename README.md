<p align="center">
  <img src="./assets/stripmall-icon.svg" width="80" height="80" alt="StripMall logo" />
</p>

<h1 align="center">StripMall</h1>

<p align="center">One web app for all your AI coding subscriptions and API keys.</p>

StripMall runs the official coding agent CLIs on your machine (Claude Code, Codex, OpenCode, Pi, and more) and gives them one dark, Claude Desktop-style chat window in your browser. Sign in with the subscriptions you already pay for, add API keys next to them, and switch between them from the model menu when one runs low.

> StripMall is an unofficial fork of [T3 Code](https://github.com/pingdotgg/t3code) (MIT). It is not made, endorsed, or supported by T3 Tools or Ping.gg. The docs in `docs/` come from upstream and still say "T3 Code" in places.

## How sign-in works

- **Claude Pro/Max**: sign in to the official Claude Code CLI (`claude`, then `/login`). StripMall drives that CLI, so your subscription stays inside Anthropic's own app.
- **ChatGPT Plus/Pro**: sign in to Codex from **Settings → Providers → Codex → Sign in**.
- **API keys**: open **Settings → Providers → API keys** and paste an Anthropic or OpenRouter key. Each key gets its own provider, so your subscription login stays as it is. OpenAI keys go through Codex's own sign-in (**Sign in → API key**). Keys are kept in the server's secret store, not in `settings.json`.

## Run it

You need [Node.js 26.13.1](https://nodejs.org) and pnpm (`corepack enable`).

```bash
pnpm install
```

```bash
pnpm run dev
```

Open the pairing link it prints (it looks like `http://127.0.0.1:5733/pair#token=...`). The app starts in dark mode with the StripMall theme. You can change themes in **Settings → Appearance**.

## Good to know

- StripMall keeps its data in `~/.t3/userdata`, the same folder T3 Code uses. Don't run both on the same computer at once.
- Product usage telemetry is off by default.
- See [LICENSE](./LICENSE) for the MIT license and [TRADEMARK.md](./TRADEMARK.md) for the upstream trademark rules this fork follows.
