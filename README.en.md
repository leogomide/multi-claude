<h1 align="center">multi-claude</h1>

<p align="center">
  <a href="README.md">Português</a> · <b>English</b> · <a href="README.es.md">Español</a>
</p>

<div align="center">

[![Version](https://img.shields.io/badge/version-2.7.0-blue)](https://github.com/leogomide/multi-claude/releases)
[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)
[![NPM](https://img.shields.io/badge/npm-%40leogomide%2Fmulti--claude-red)](https://www.npmjs.com/package/@leogomide/multi-claude)
[![Node](https://img.shields.io/badge/node-%3E%3D22-339933)](https://nodejs.org)
[![Claude Code](https://img.shields.io/badge/Claude-Code-orange)](https://docs.anthropic.com/en/docs/claude-code)

</div>

<div align="center">
  <img src="cover.png" alt="multi-claude" width="500"/>
</div>

<div align="center">

https://github.com/user-attachments/assets/4fd40221-a530-479e-b5df-d0f8a04c86a0

</div>

**Use [Claude Code](https://docs.anthropic.com/en/docs/claude-code) with any AI provider — and switch between them in seconds.**

Type `mclaude`, pick a provider and a model from a terminal menu, and Claude Code opens already configured. No environment variables to edit, no keys to copy around.

---

<div align="center">
  <sub>SPONSORED BY</sub>
  <br><br>
  <a href="https://flatt.com.br/?utm_source=github&utm_medium=sponsor&utm_campaign=multi-claude">
    <img src="assets/sponsors/assinatura-azul.svg" alt="Flatt" height="72"/>
  </a>
  <h3>Flatt — inference at a flat rate.</h3>
  <p>
    Your agent runs all day, all month — the bill doesn't move.<br>
    An Anthropic-compatible API built into <b>mclaude</b> as a native provider:<br>
    first on the list, just paste your key.
  </p>
  <a href="https://flatt.com.br/?utm_source=github&utm_medium=sponsor&utm_campaign=multi-claude">
    <img src="https://img.shields.io/badge/Get%20started%20with%20Flatt-315CDE?style=for-the-badge" alt="Get started with Flatt"/>
  </a>
</div>

---

## Why multi-claude

- **20+ providers in one menu** — DeepSeek, OpenRouter, Z.AI, MiniMax, Kimi, Ollama, LM Studio and more, plus any Anthropic-compatible gateway.
- **Multiple Anthropic accounts** — switch between personal and work accounts without logging out.
- **Isolated installations** — separate settings, MCP servers and history per context (work, personal, client).
- **Protected keys** — your API keys are encrypted on disk, with an optional master password.
- **Rich status line** — model, tokens, cost and context usage in real time inside Claude Code.
- **Interface in English**, Portuguese or Spanish.

## Installation

Requirements: [Node.js](https://nodejs.org) 22 or newer and [Claude Code](https://docs.anthropic.com/en/docs/claude-code).

```bash
npm i -g @leogomide/multi-claude
```

It also works with `pnpm add -g @leogomide/multi-claude` or `bun add -g @leogomide/multi-claude`. To run it without installing: `npx @leogomide/multi-claude`.

To update, use the update option inside the app or reinstall with the same package manager. To uninstall: `npm rm -g @leogomide/multi-claude`.

- **Only have Bun?** Run it with `bunx @leogomide/multi-claude`. A globally installed `mclaude` needs Node.js on the PATH.
- **Behind a corporate proxy?** Set `NODE_USE_ENV_PROXY=1` (Node 22.21+) along with `HTTPS_PROXY`, and `NODE_EXTRA_CA_CERTS` if your network uses its own CA.

## Usage

```bash
mclaude
```

1. Pick a provider from the main menu (or add one under **Manage providers**)
2. Pick a model
3. Pick an installation (or use the default)
4. Claude Code opens fully configured

Any extra argument is forwarded to Claude Code — for example, `mclaude -p "explain this codebase"`.

## Supported providers

| Provider | Type | Get access |
|----------|------|------------|
| ★ Flatt | Subscription plan (flat rate) | [flatt.com.br](https://flatt.com.br/?utm_source=github&utm_medium=sponsor&utm_campaign=multi-claude) |
| Anthropic | Claude account (OAuth) | [claude.ai](https://claude.ai) |
| Anthropic (setup-token) | Claude account (long-lived token) | `claude setup-token` |
| Alibaba Cloud | Subscription plan | [Model Studio](https://bailian.console.alibabacloud.com/) |
| BytePlus ModelArk | Subscription plan | [BytePlus](https://www.byteplus.com/en/activity/codingplan) |
| DeepSeek | API | [platform.deepseek.com](https://platform.deepseek.com) |
| Kimi Code | Subscription plan | [kimi.com](https://www.kimi.com/code/docs/en/more/third-party-agents.html) |
| MiniMax M Plan | Subscription plan | [platform.minimax.io](https://platform.minimax.io/console/plan) |
| MiniMax (API) | API | [platform.minimax.io](https://platform.minimax.io) |
| Moonshot AI | API | [platform.moonshot.ai](https://platform.moonshot.ai) |
| NanoGPT | Aggregator | [nano-gpt.com](https://nano-gpt.com/api) |
| Novita AI | API | [novita.ai](https://novita.ai) |
| OpenCode Zen | Aggregator | [opencode.ai](https://opencode.ai/zen) |
| OpenCode Go | Subscription plan | [opencode.ai](https://opencode.ai/go) |
| OpenRouter | Aggregator | [openrouter.ai](https://openrouter.ai/keys) |
| Poe | Aggregator | [poe.com](https://poe.com) |
| Requesty | Aggregator | [requesty.ai](https://requesty.ai) |
| Z.AI Coding Plan | Subscription plan | [z.ai](https://z.ai/subscribe) |
| LiteLLM Proxy | Self-hosted proxy | [docs.litellm.ai](https://docs.litellm.ai/docs/) |
| llama.cpp | Local | [GitHub](https://github.com/ggml-org/llama.cpp) |
| LM Studio | Local | [lmstudio.ai](https://lmstudio.ai) |
| Ollama | Local | [ollama.com](https://ollama.com) |
| OmniRoute | Local | [GitHub](https://github.com/diegosouzapw/OmniRoute) |
| 9Router | Local | [GitHub](https://github.com/decolua/9router) |
| Custom provider | Any Anthropic-compatible API | — |

Local providers need no API key. Flatt, OpenRouter, NanoGPT, OpenCode, LiteLLM and the local providers load their model list automatically.

### Custom provider

Using a gateway that is not on the list? Pick **Custom provider**: enter a name, the base URL and the token, and you are done. The model list is fetched from the endpoint itself. It works with corporate proxies, self-hosted gateways and any service that speaks the Anthropic API.

## Multiple Anthropic accounts

Add as many Anthropic (OAuth) accounts as you like — "Work", "Personal" — and log in once to each. Every account uses its own installation, with fully separate settings, history and MCP servers.

No browser at hand, or want the same login on several machines? Run `claude setup-token` (requires a Pro, Max, Team or Enterprise plan), paste the token into the **Anthropic (setup-token)** provider and you are done: mclaude sends it as `CLAUDE_CODE_OAUTH_TOKEN`. The token lasts 1 year, Claude Code picks the model itself (`/model`) and it works with the default installation too. `--bare` mode ignores this token.

## Isolated installations

Claude Code uses `~/.claude/` by default. Under **Manage installations** you create independent configuration directories and choose which one to use for each session.

## Status line

mclaude adds a status line to Claude Code with real-time session information. Pick a template under **Settings → Status line**:

```
Provider/Opus (master +45 -7)
Input:84.2k    | Output:62.8k   | Cache:20.6M
Session:3h31m  | API:1h38m      | Cost:$11.15    | $0.19/min
━━━━━━━━━━━━━━━━━━━━━━━━╌╌╌╌╌╌╌ | 153.9k/77%     | 46.1k/23% left (imminent)
```

The `full`, `slim`, `mini`, `cost`, `perf` and `context` templates are also available.

## Automation (headless mode)

Skip the menu by passing the provider on the command line — handy for scripts and AI agents:

```bash
mclaude --provider deepseek --model deepseek-chat -p "explain this function"
mclaude --list   # prints providers, models and installations as JSON
```

The [`mclaude-headless`](.claude/skills/mclaude-headless/) skill teaches agents to use mclaude this way. See every option with `mclaude --help`.

## Security

API keys are encrypted with **AES-256-GCM** before they touch the disk. For an extra layer, turn on a master password under **Settings → Set master password**.

## Sponsors

<a href="https://flatt.com.br/?utm_source=github&utm_medium=sponsor&utm_campaign=multi-claude">
  <img src="assets/sponsors/simbolo-azul.svg" alt="Flatt" width="40" align="left"/>
</a>

**[Flatt](https://flatt.com.br/?utm_source=github&utm_medium=sponsor&utm_campaign=multi-claude)** — flat-rate LLM inference for coding agents that run all day. A native mclaude provider, first on the list.

<br clear="left"/>

## What's new

See the [CHANGELOG](CHANGELOG.md) or the [releases](https://github.com/leogomide/multi-claude/releases). The history is also available inside the app, on the **Changelog** screen.

## Development

```bash
pnpm install             # installs and builds (prepare)
pnpm link --global       # exposes the local `mclaude` (run `pnpm setup` once first)
pnpm build:watch         # continuous rebuild; in another terminal: mclaude
pnpm check-types         # type check
pnpm test                # tests (Vitest)
pnpm lint                # biome
```

## License

[MIT](./LICENSE)
