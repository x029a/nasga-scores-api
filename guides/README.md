# Guides

Step-by-step guides for people. Each has the same example in Python, TypeScript, Node.js and C#.

1. [List games](01-list-games.md)
2. [Read a game's results](02-game-results.md)
3. [Season leaderboard](03-leaderboard.md)
4. [Athletes](04-athletes.md)
5. [World records, organizations and supported classes](05-reference-data.md)
6. [Create and update a game](06-manage-games.md)
7. [Save results](07-save-results.md)
8. [Errors and retries](08-errors-and-retries.md)

## Set up

First, [get a token](../docs/get-an-api-token.md) and put it in `NASGA_API_KEY`. Guides 1 to 4 work without one.

The examples use a small client from [`client/`](client). It adds your token, retries safely and turns errors into exceptions. Copy the one for your language next to your script.

### Python

You need Python 3.9 or later.

```bash
pip install requests
```

Copy [`client/python/nasga.py`](client/python/nasga.py), save an example as `example.py` beside it, then:

```bash
python example.py
```

### TypeScript

You need Node.js 22.18 or later, which runs TypeScript directly.

Copy [`client/typescript/nasga.ts`](client/typescript/nasga.ts), save an example as `example.ts` beside it, then:

```bash
node example.ts
```

Node doesn't check types. To do that in your project, install `typescript` and `@types/node`, and turn on `allowImportingTsExtensions` and `noEmit`.

### Node.js

You need Node.js 22.18 or later.

Copy [`client/node/nasga.mjs`](client/node/nasga.mjs), save an example as `example.mjs` beside it, then:

```bash
node example.mjs
```

### C#

You need the .NET 8 SDK or later.

```bash
dotnet new console -o NasgaExample
```

Copy [`client/csharp/Nasga.cs`](client/csharp/Nasga.cs) into `NasgaExample`, replace `Program.cs` with an example, then:

```bash
dotnet run --project NasgaExample
```

## Before you change anything

Guides 6 and 7 change real games on the live site, and there's no separate test site. Their examples only show what they would do until you add `--save`.

Working with an AI assistant instead? See [`ai/`](../ai/README.md).
