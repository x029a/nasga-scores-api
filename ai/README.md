# For AI agents

Everything an AI agent needs to use the NASGA Scores API.

| File | What it's for |
|---|---|
| [`AGENTS.md`](AGENTS.md) | The guide: endpoints, formats and safety rules. Give an agent this first. |
| [`tools.json`](tools.json) | All 23 endpoints as tool definitions, for agents you build yourself |
| [`prompts/`](prompts) | Prompts to copy and paste |
| [`../openapi/nasga-scores-api.json`](../openapi/nasga-scores-api.json) | The OpenAPI spec, for tools that import one |

The live site also serves a short guide at [nasgascores.com/agents.txt](https://nasgascores.com/agents.txt).

## Use it with an assistant

1. [Get a token](../docs/get-an-api-token.md). Choose **Read** only, unless the assistant will enter results.
2. Give the assistant [`AGENTS.md`](AGENTS.md), as an attachment, project instructions or this link:
   `https://raw.githubusercontent.com/x029a/nasga-scores-api/main/ai/AGENTS.md`
3. Paste a prompt from below and fill in the parts in `[brackets]`.

The assistant must be able to make web requests with a custom header. If yours can only open web pages, it can still answer questions about public data, but it can't use a token.

> [!CAUTION]
> Anything you paste into a chat may be stored by that service. Where you can, put the token in an environment variable called `NASGA_API_KEY` instead. If you do paste one, use a separate key and revoke it when you're done.

## Prompts

| Look things up (no token, or Read) | |
|---|---|
| [Find games](prompts/read/find-games.md) | Past or upcoming games by place, name or date |
| [Recap a game](prompts/read/game-recap.md) | Winners, standout marks and a short write-up |
| [Season leaderboard](prompts/read/season-leaderboard.md) | The top 10 and what decided it |
| [Scout an athlete](prompts/read/scout-athlete.md) | Bests, ranks, achievements and trends |
| [Head to head](prompts/read/head-to-head.md) | Two athletes compared |
| [World records](prompts/read/world-records.md) | Records, and how close someone is (Read token) |

| Change a game you manage (Read and Write) | |
|---|---|
| [Create a game](prompts/write/create-game.md) | Set up a game and its classes |
| [Update a game](prompts/write/update-game.md) | Change dates, place or links |
| [Enter results](prompts/write/enter-results.md) | From a photo, PDF or spreadsheet |
| [Correct a mark](prompts/write/correct-mark.md) | Fix one mark and nothing else |

| Build something (for coding assistants) | |
|---|---|
| [Results on a website](prompts/build/website-results.md) | A cached results page |
| [Copy results to a database](prompts/build/sync-database.md) | A nightly sync |
| [Publish from a scoring app](prompts/build/scoring-app.md) | Send results to a game you manage |

To give an agent standing instructions, use the [system prompt](prompts/system-prompt.md).

## Build your own agent

[`tools.json`](tools.json) has two parts. `tools` is the list to give the model. `http` says which request each tool makes. The definitions use `input_schema`, as the Claude API does; for APIs that call it `parameters`, rename that key.

This runs a tool call from a model, and won't make a change unless a person agrees:

```python
import json
import os

import requests

spec = json.load(open("tools.json", encoding="utf-8"))
TOOLS = spec["tools"]  # give these to the model


def run_tool(name, args):
    call = spec["http"][name]
    if call["method"] != "GET":
        print(json.dumps(args, indent=2, ensure_ascii=False))
        if input(f"Let the agent run {name}? Type yes: ").strip().lower() != "yes":
            return {"error": "The user said no. Nothing was changed."}

    # "id" fills the path. The rest are query parameters, apart from the body.
    path = call["path"].replace("{id}", str(int(args.get("id", 0))))
    query = {key: args[key] for key in call.get("query", []) if key in args}
    key = os.environ.get("NASGA_API_KEY")
    res = requests.request(
        call["method"], spec["baseUrl"] + path, params=query, json=args.get("body"),
        headers={"X-Api-Key": key} if key else {}, timeout=60,
    )
    try:
        data = res.json()
    except ValueError:
        data = None
    if not res.ok or data is None:
        return {"error": f"HTTP {res.status_code}", "details": data}
    return data
```

Keep the check on changes in your code, not only in the prompt. For an agent that only looks things up, use a read-only token and leave out the three tools that aren't `GET`: `createGame`, `updateGame` and `saveScoreSheet`.
