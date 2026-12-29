<p align="center">
  <a href="https://nasgascores.com"><img src="assets/nasga-logo.svg" alt="NASGA" width="420"></a>
</p>

<h1 align="center">NASGA Scores API</h1>

<h3 align="center">Highland Games results, athletes and rankings as JSON</h3>

<p align="center">
  <a href="docs/api-reference.md"><img alt="API: REST and JSON" src="https://img.shields.io/badge/API-REST%20%2B%20JSON-C22026"></a>
  <a href="openapi/nasga-scores-api.json"><img alt="OpenAPI 3.0" src="https://img.shields.io/badge/OpenAPI-3.0-6BA539?logo=openapiinitiative&logoColor=white"></a>
  <a href="https://nasgascores.com/api-docs"><img alt="Swagger: live docs" src="https://img.shields.io/badge/Swagger-Live%20docs-85EA2D?logo=swagger&logoColor=white"></a>
  <a href="docs/api-reference.md"><img alt="24 endpoints" src="https://img.shields.io/badge/Endpoints-24-0A7BBB"></a>
  <a href="docs/get-an-api-token.md"><img alt="Auth: X-Api-Key" src="https://img.shields.io/badge/Auth-X--Api--Key-F28C28"></a>
  <a href="ai/README.md"><img alt="AI agents: ready" src="https://img.shields.io/badge/AI%20Agents-Ready-7B2D8E"></a>
  <br>
  <a href="guides/README.md"><img alt="Python 3.9+" src="https://img.shields.io/badge/Python-3.9%2B-3776AB?logo=python&logoColor=white"></a>
  <a href="guides/README.md"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5%2B-3178C6?logo=typescript&logoColor=white"></a>
  <a href="guides/README.md"><img alt="Node.js 22.18+" src="https://img.shields.io/badge/Node.js-22.18%2B-5FA04E?logo=nodedotjs&logoColor=white"></a>
  <a href="guides/README.md"><img alt="C# on .NET 8+" src="https://img.shields.io/badge/C%23-.NET%208%2B-512BD4?logo=dotnet&logoColor=white"></a>
  <a href="https://github.com/x029a/nasga-scores-api/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/x029a/nasga-scores-api?style=flat&logo=github"></a>
</p>

<p align="center">
  Look up any game, athlete, personal best or season ranking on <a href="https://nasgascores.com">NASGA Scores</a>,<br>
  and enter results for the games you manage.
</p>

<p align="center">
  <a href="docs/get-an-api-token.md">🔑 Get a token</a> •
  <a href="docs/how-it-works.md">🗺️ How it works</a> •
  <a href="docs/api-reference.md">📖 API reference</a> •
  <a href="https://nasgascores.com/api-docs">🧪 Swagger</a> •
  <a href="https://control-tower.nasgascores.com">🎮 Playground</a> •
  <a href="guides/README.md">🛠️ Guides</a> •
  <a href="ai/README.md">🤖 AI agents</a>
</p>

---

## Quick start

Most of the API answers without a token, so you can try it now:

```bash
curl "https://nasgascores.com/api/athletes?year=2026&gender=Men&classGroup=Pro&pageSize=5"
```

For world records, or to change anything, [get a token](docs/get-an-api-token.md) and send it in the `X-Api-Key` header:

```bash
export NASGA_API_KEY="nasg_your_key_here"
curl "https://nasgascores.com/api/world-records" -H "X-Api-Key: $NASGA_API_KEY"
```

## Try it without changing anything

[Control Tower](https://control-tower.nasgascores.com) is a playground for this API. It runs real calls on a private, temporary copy that lasts 30 minutes, and writes the code for each one in cURL, Python, C# and JavaScript. You need a token with Write to start. To use the playground from your own code, see [Playground](docs/api-reference.md#playground).

<a href="https://control-tower.nasgascores.com"><img src="assets/control-tower-framed.png" alt="Control Tower: a list of API calls, and the Create a game request with its cURL code"></a>

<p align="center">
  <a href="https://control-tower.nasgascores.com"><img src="assets/control-tower-response-framed.png" width="49%" alt="The List events call with its Python code and the real response"></a>
  <a href="https://control-tower.nasgascores.com"><img src="assets/control-tower-activity-framed.png" width="49%" alt="What the status codes mean, your games and results, and the calls you've made"></a>
</p>

## What you can do

| I want to… | Token | Guide |
|---|---|---|
| Find games and what's coming up | Optional | [List games](guides/01-list-games.md) |
| Read a game's results | Optional | [Read a game's results](guides/02-game-results.md) |
| Show the season rankings | Optional | [Season leaderboard](guides/03-leaderboard.md) |
| Look up an athlete, their bests and ranks | Optional | [Athletes](guides/04-athletes.md) |
| Get world records and organizations | Read, for records | [World records and organizations](guides/05-reference-data.md) |
| Create a game or change its details | Write | [Create and update a game](guides/06-manage-games.md) |
| Enter or correct results | Write | [Save results](guides/07-save-results.md) |
| Handle errors well | – | [Errors and retries](guides/08-errors-and-retries.md) |

Every guide has the same example in Python, TypeScript, Node.js and C#.

> [!WARNING]
> **Saving results replaces the whole game.** `PUT /api/games/{id}/scores/bulk` deletes every class and athlete you leave out.
> Read the sheet, change it, and send all of it back. See [Saving results](docs/saving-results.md).

## How it fits together

```mermaid
flowchart LR
    You["Your app, script<br>or AI agent"] -->|"HTTPS + X-Api-Key"| API["NASGA Scores API<br>nasgascores.com/api"]
    API --> G["Games<br>and results"]
    API --> A["Athletes<br>and rankings"]
    API --> R["World records and<br>organizations"]
```

[How it works](docs/how-it-works.md) explains tokens, permissions, the data and saving, with diagrams.

## What's in this repository

| Folder | What's there |
|---|---|
| [`docs/`](docs) | [Getting a token](docs/get-an-api-token.md), [how it works](docs/how-it-works.md), the [reference](docs/api-reference.md) and [saving results](docs/saving-results.md) |
| [`guides/`](guides/README.md) | Step-by-step guides for people, with examples in four languages and a small client for each |
| [`ai/`](ai/README.md) | An agent guide, tool definitions and ready-to-paste prompts |
| [`openapi/`](openapi/nasga-scores-api.json) | OpenAPI spec for the supported endpoints |

## Good to know

- **Keep tokens secret.** Use them on a server or in a script, never in browser code, a repository or a URL.
- **Be gentle.** There's no published rate limit. Make one request at a time, and cache what you fetch.
- **Supported endpoints.** The ones documented here are the supported API. The [Swagger docs](https://nasgascores.com/api-docs) list every endpoint; the others serve the site itself and may change.
- **Swagger is live.** *Try it out* calls the real site, so a `POST`, `PUT` or `DELETE` there changes real data.
- **Questions?** Email [contactus@nasgascores.com](mailto:contactus@nasgascores.com). For a request that failed, include its `X-Request-Id`.
