# How the API works

The NASGA Scores API is the same service that runs [nasgascores.com](https://nasgascores.com). You send an HTTPS request and get JSON back. What you read is what the site shows, and what you save appears on the site.

- [The big picture](#the-big-picture)
- [How the data fits together](#how-the-data-fits-together)
- [What happens to a request](#what-happens-to-a-request)
- [Who can change what](#who-can-change-what)
- [Reading results](#reading-results)
- [Saving results](#saving-results)
- [How rankings are worked out](#how-rankings-are-worked-out)
- [The life of a token](#the-life-of-a-token)

## The big picture

```mermaid
flowchart LR
    subgraph Yours["Your side"]
        S["Script or server"]
        W["Website"]
        AI["AI agent"]
    end
    W -->|"never holds the token"| S
    S -->|"X-Api-Key"| K
    AI -->|"X-Api-Key"| K
    subgraph NASGA["nasgascores.com"]
        K["Check the token<br>and its permissions"] --> E["Endpoints"]
        E --> D[("Games, results<br>and athletes")]
        Site["The website"] --> D
    end
```

A website should get its data from your own server, so the token never reaches a visitor's browser.

## How the data fits together

A **game** is one event on one date. It has **classes**, such as Amateur Men A. Each athlete in a class has one **result**: a row of marks, one for each event they threw.

```mermaid
erDiagram
    ORGANIZATION |o--o{ GAME : sanctions
    GAME ||--o{ GAME_CLASS : has
    NASGA_CLASS ||--o{ GAME_CLASS : "is held as"
    GAME_CLASS ||--o{ RESULT : contains
    ATHLETE ||--o{ RESULT : earns
    ATHLETE |o--o{ WORLD_RECORD : holds

    GAME {
        int id
        string name
        datetime date
        string measurementSystem
    }
    GAME_CLASS {
        int gameClassId
        string className
    }
    RESULT {
        int scoreId
        string place
        string marks
    }
    ATHLETE {
        int athleteId
        string athleteName
    }
```

Three ids are easy to mix up:

| Id | What it is | Stays the same? |
|---|---|---|
| `athleteId` | One athlete | Across every game. If two records are combined, the old id answers 404 with `mergedInto`. |
| `scoreId` | One athlete's result in one class at one game | For as long as that result exists |
| `gameClassId` | One class at one game | Only for that game. Match classes between games by `className`. |

## What happens to a request

```mermaid
flowchart TD
    A["Request arrives"] --> T{"Token?"}
    T -->|"None, public data"| OK["200 and JSON"]
    T -->|"Needed but missing,<br>wrong or revoked"| U["401"]
    T -->|"Lacks Read (GET)<br>or Write (the rest)"| F["403"]
    T -->|Good| C{"Reading or<br>changing?"}
    C -->|Reading| OK
    C -->|Changing| E{"Your game, and<br>valid data?"}
    E -->|"Not your game"| F
    E -->|"Not valid"| Bad["400 and what to fix"]
    E -->|Yes| OK
```

A wrong or revoked token gets a `401` even on public data. Every answer to a request with a token has an `X-Request-Id` header.

## Who can change what

A write token follows its owner's rights on the site. You can change a game if you created it, were made one of its administrators or score keepers, or it's open to all NASGA members. NASGA's site administrators can change any game.

No token can delete a game, claim one, or change who manages an existing one. Those answer `403`; do them on the website.

Ask first with `GET /api/games/{id}/can-edit`. Changes are recorded in the game's audit log under your name.

## Reading results

```mermaid
sequenceDiagram
    participant App as Your app
    participant API as NASGA Scores API
    App->>API: GET /api/games?year=2026&search=celtic
    API-->>App: matching games with their ids
    App->>API: GET /api/games/{id}
    API-->>App: the game, its classes and every mark
    App->>API: GET /api/athletes/{athleteId}/personal-bests
    API-->>App: that athlete's best marks
    Note over App: Cache the answers. Past results rarely change.
```

## Saving results

A game's results are one **score sheet**. You read it, change it and send all of it back.

```mermaid
sequenceDiagram
    participant App as Your app
    participant API as NASGA Scores API
    App->>API: GET /api/games/{id}/can-edit
    API-->>App: canEdit: true
    App->>API: GET /api/games/{id}/scores/bulk
    API-->>App: the whole sheet
    Note over App: Change what you need.<br>Keep every other class and athlete.
    App->>API: PUT /api/games/{id}/scores/bulk
    alt Every mark can be read
        API-->>App: 200 with the ids, in the order sent
        App->>API: GET /api/games/{id}/scores/bulk
        API-->>App: the saved sheet, to check
    else A mark can't be read
        API-->>App: 400 with each problem. Nothing is saved.
    end
```

This is what happens to each row when you save:

```mermaid
flowchart TD
    R{"Where is the row?"} -->|"Sent, scoreId above 0"| U["Updated"]
    R -->|"Sent, scoreId 0"| N["Added as a new result"]
    R -->|"On the site, but not sent"| D["Deleted"]
    N --> I{"athleteId sent?"}
    I -->|Yes| L["Linked to that athlete"]
    I -->|"0"| Q{"Name matches exactly?"}
    Q -->|Yes| L
    Q -->|No| C["New athlete created"]
```

The save is all or nothing: if part of it fails, none of it is kept. There's no check for someone else editing at the same time, so the last save wins. Read the sheet just before you save. [Saving results](saving-results.md) has every rule.

## How rankings are worked out

```mermaid
flowchart LR
    A["Best mark in<br>each event<br>this season"] --> B["Compare with the<br>best mark in the field"]
    B --> C["Up to 1,000 points<br>per event"]
    C --> D["Add up the events"]
    D --> E["Rank by total"]
```

In the leaderboard, `total` is the sum and `breakdown` shows the points for each event. Ranks start again every season.

A caber turned to 12:00 is worth 1,000 points, falling to 500 at 9:00 or 3:00. A caber that didn't turn is recorded in degrees and scores 0.

## The life of a token

```mermaid
stateDiagram-v2
    [*] --> Active: Generate Key (shown once)
    Active --> Active: Used in X-Api-Key
    Active --> Revoked: Revoke
    Revoked --> [*]: Every request gets 401
```

NASGA Scores keeps only a scrambled copy (a hash) of your token, so a lost one can't be recovered. See [Get an API token](get-an-api-token.md).
