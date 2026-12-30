# API reference

The 24 supported endpoints. For full field-by-field schemas, use the [OpenAPI spec](../openapi/nasga-scores-api.json) or the live [Swagger docs](https://nasgascores.com/api-docs), which also list the site's own endpoints.

**Contents:** [Basics](#basics) · [Games](#games) · [Changing games](#changing-games) · [Athletes and rankings](#athletes-and-rankings) · [Reference data](#reference-data) · [Errors](#errors)

## Basics

| | |
|---|---|
| Base address | `https://nasgascores.com/api` |
| Token | `X-Api-Key: nasg_…` header. See [Get an API token](get-an-api-token.md). |
| Format | JSON. Send `Content-Type: application/json` with a body. |
| Dates | Local to the game, with no time zone: `2026-09-26T00:00:00` |
| Marks | Text, as entered: `42' 6"`, `12.95m`; caber `12:00` or `45°`. `null` means no mark. |
| Pages | `page` (from 1) and `pageSize`. The answer's `totalCount` covers every page. |
| Limits | No published rate limit. Make one request at a time and cache answers. |

**Token** in the tables means: *Optional*, works without one; *Read* or *Write*, needs a token with that permission. If you send a token, a `GET` needs it to have Read.

New fields may be added to answers, so ignore any you don't recognize.

> [!TIP]
> A mistyped path can answer `200` with the website's HTML instead of a `404`. If JSON parsing fails, check the address and the `Content-Type` first.

## Games

### List games

`GET /api/games` · Token: Optional

| Parameter | |
|---|---|
| `year`, `month` | Season, and month 1 to 12 |
| `search` | Text in the name or location |
| `page`, `pageSize` | 20 per page by default, up to 2000 |
| `lite` | `true` is faster but skips counting, so `athleteCount` is 0 |
| `requireLinkedScores` | `true` lists only games with results |

Newest first, upcoming games included.

```json
{
  "games": [
    {
      "id": 1234,
      "name": "Example Highland Games",
      "location": "Austin, TX",
      "country": "United States",
      "date": "2026-11-07T00:00:00",
      "slug": "example-highland-games-2026",
      "photo": "/api/games/1234/photo",
      "latitude": 30.26,
      "longitude": -97.74,
      "athleteCount": 64,
      "organization": "Example Athletics"
    }
  ],
  "totalCount": 354,
  "page": 1,
  "pageSize": 20
}
```

Photo addresses are relative to `https://nasgascores.com`.

### List years with games

`GET /api/games/years` · Token: Optional

Answers `[2027, 2026, 2025, …]`. Takes `requireLinkedScores`.

### Get a game and its results

`GET /api/games/{id}` · Token: Optional

The game's details, plus `classes`, each with its `athletes` in finishing order.

```json
{
  "id": 1234,
  "name": "Example Highland Games",
  "location": "Austin, TX",
  "address": null,
  "city": "Austin",
  "state": "TX",
  "zip": null,
  "country": "United States",
  "measurementSystem": "imperial",
  "date": "2026-11-07T00:00:00",
  "endDate": null,
  "slug": "example-highland-games-2026",
  "websiteUrl": null,
  "registrationUrl": null,
  "photo": null,
  "description": null,
  "externalLinks": null,
  "classes": [
    {
      "id": 5123,
      "className": "Amateur Men A",
      "notes": null,
      "records": null,
      "eventDetails": null,
      "isCustom": false,
      "athletes": [
        {
          "id": 9001,
          "athleteId": 7001,
          "athleteName": "Jane Doe",
          "place": "1st",
          "points": 0,
          "braemar": "34' 2\"",
          "open": "41' 6\"",
          "hwd": "38' 0\"",
          "lwd": "72' 3\"",
          "hh": "98' 1\"",
          "lh": "121' 0\"",
          "wob": "15' 0\"",
          "sheaf": "26' 0\"",
          "caber": "12:00"
        }
      ]
    }
  ],
  "allowAllNasga": false,
  "administrators": [],
  "organization": "Example Athletics"
}
```

An athlete's `id` is the result's id, called `scoreId` on the score sheet. A `place` of `---` means unplaced, and `PR` means a throw for a personal record outside the competition. Some fields are left out above.

### Get the score sheet

`GET /api/games/{id}/scores/bulk` · Token: Optional

The results in the shape you send back to save them. See [Saving results](saving-results.md#the-sheet).

### Check if you can change a game

`GET /api/games/{id}/can-edit` · Token: Read

Answers `{"canEdit": true, "role": "Admin"}`. `role` appears only when you have one on the game. Without a token, `canEdit` is always `false`. It checks your rights to the game, not your token's: a read-only token can get `true` and still be refused when saving.

## Changing games

### Create a game

`POST /api/games` · Token: Write

You become the game's admin. `eventName`, `city` and `country` are required. Send `startDate` too, or the game won't appear under any year.

| Field | |
|---|---|
| `eventName` | The games' name |
| `startDate`, `endDate` | `2026-06-13` or `2026-06-13T09:00:00` |
| `streetAddress`, `city`, `state`, `zip` | For the US, Canada and Australia, `state` must be a real state or province |
| `country` | Name or two-letter code. Can be left out when `state` is a US state or Canadian province |
| `measurementSystem` | `imperial` or `metric`. The country's usual one if left out. |
| `organization` | A name from [`GET /api/organizations`](#list-organizations) |
| `description`, `websiteUrl`, `registrationUrl` | |
| `externalLinks` | A list of `{"url": "…", "label": "…"}` |
| `photo` | A data URL: `data:image/jpeg;base64,…` |
| `administrators` | User ids of others who manage it. Set them when creating; later changes are made on the website |

```json
{
  "id": 1234,
  "name": "Example Highland Games",
  "location": "Austin, TX",
  "date": "2026-06-13T00:00:00",
  "endDate": null,
  "slug": "example-highland-games-2026",
  "message": "Event created successfully"
}
```

Add classes and results afterwards with the score sheet. If a request times out, look for the game before trying again, because a repeat creates a second one.

### Update a game's details

`PUT /api/games/{id}` · Token: Write, on a game you can change

**Replaces the details.** Takes the same fields as creating, plus `allowAllNasga`, which lets every NASGA member enter results. A field you leave out is cleared, except `photo`, `measurementSystem` and `administrators`, which stay as they are. Leaving out `allowAllNasga` turns it off.

Leave `administrators` out. A token can't change who manages an existing game, so sending a different list answers `403` and saves nothing.

Start from `GET /api/games/{id}`, but note that some names differ:

| `GET` gives | `PUT` takes |
|---|---|
| `name` | `eventName` |
| `date` | `startDate` |
| `address` | `streetAddress` |
| `externalLinks`, as JSON **text** | `externalLinks`, as a **list**: parse it first |
| `photo`, as an address | Leave it out to keep the photo |

The rest have the same name. Leave out `classes`; results aren't affected. The [guide](../guides/06-manage-games.md) has code for this.

### Save the score sheet

`PUT /api/games/{id}/scores/bulk` · Token: Write, on a game you can change

**Replaces every result. Anything left out is deleted.** Read [Saving results](saving-results.md) before using it.

## Athletes and rankings

### Season leaderboard

`GET /api/athletes` · Token: Optional

| Parameter | |
|---|---|
| `year` | Season |
| `gender` | `Men` or `Women` |
| `classGroup` | `Pro`, `Amateur`, `Masters`, `Lightweight`, `Juniors` or `Adaptive` |
| `ageBand` | For Masters, such as `40-49` |
| `className` | An exact class name; repeat it for several |
| `search` | Part of a name. The class, gender and age filters are then ignored. |
| `sortBy`, `sortDir` | `rank`, `name` or `total`; `asc` or `desc` |
| `page`, `pageSize` | 50 per page by default, up to 5000 |

```json
{
  "athletes": [
    {
      "rank": 1,
      "athleteId": 7001,
      "name": "Jane Doe",
      "total": 7812.4,
      "gamesPlayed": 7,
      "breakdown": {
        "athleteId": 7001,
        "athleteName": "Jane Doe",
        "totalPoints": 7812.4,
        "implements": [
          { "key": "Braemar", "label": "Braemar", "bestMark": "34' 2\"", "maxMark": "38-1", "points": 897.1 }
        ]
      },
      "braemar": "34' 2\"",
      "caber": "12:00"
    }
  ],
  "totalCount": 157,
  "page": 1,
  "pageSize": 50
}
```

Each row has all nine events. [How rankings are worked out](how-it-works.md#how-rankings-are-worked-out) explains `total`.

### Find an athlete

`GET /api/athletes/search?q=` · Token: Optional

Takes 2 or more characters and answers up to 10 matches: `[{"id": 7001, "athleteName": "Jane Doe", "classes": ["Amateur Women A"], "claimed": false}]`. `claimed` means someone has linked the record to their account.

### Get an athlete

`GET /api/athletes/{id}` · Token: Optional

The profile (`athleteName`, `hometown`, `bio`, `avatarUrl`, `currentClassType` and more) and every result in `scores`, newest first. Each result has `eventName`, `eventYear` (a full date), `class`, `place`, `gameId` and the marks.

If two records were combined, the old id answers `404` with the one to use: `{"message": "…", "mergedInto": 7002}`.

### Personal bests

`GET /api/athletes/{id}/personal-bests` · Token: Optional

Nine rows, such as `{"id": 1, "weight": "22", "eventName": "Braemar", "score": "34' 2\""}`. A `score` of `--` means no mark. `weight` is a label for the men's open implement, not necessarily what the athlete threw.

### Current ranks

`GET /api/athletes/{id}/ranks` · Token: Optional

This season's rank in each class: `{"year": 2026, "pending": false, "ranks": [{"className": "Pro Women", "rank": 3, "fieldSize": 41}]}`. When `pending` is `true` they're still being worked out, so ask again in a minute.

### Achievements

`GET /api/athletes/{id}/achievements` · Token: Optional

`wins`, `podiums`, `games`, `seasons`, `cabersTurned`, `perfectCabers`, `bestPastRank` and `pending`.

### Ranking breakdown

`GET /api/athletes/{id}/ranking-breakdown` · Token: Optional

The points behind an athlete's ranking. It can take a long time to answer, so set a timeout. The `breakdown` in each leaderboard row is usually the better choice.

### Class names

`GET /api/athletes/classes` · Token: Optional

A list of names, `["Amateur Men A", …]`. Takes `gender`. Only classes that already have a recorded score — for the full catalog a write endpoint will accept, see [List supported classes](#list-supported-classes).

### Classes by group

`GET /api/athletes/class-taxonomy` · Token: Optional

`[{"classGroup": "Amateur", "classes": [{"id": 2, "name": "Amateur Men A", "displayName": "A", "ageBand": null}]}]`. Takes `gender` and `year`.

### Seasons with results

`GET /api/athletes/years` · Token: Optional

`[2026, 2025, …]`. Takes `className`, `classGroup`, `gender` and `ageBand`.

## Reference data

### List supported classes

`GET /api/classes` · Token: Optional

`["Amateur Men A", …]`. The full catalog a write endpoint (like saving results) will accept, sorted alphabetically — not only classes that already have a score, unlike [Class names](#class-names). Doesn't include Masters World Championship age-group classes, which only specific organizations' games may use.

### List organizations

`GET /api/organizations` · Token: Optional

`[{"id": 1, "name": "Example Athletics"}]`

### List events

`GET /api/events` · Token: Optional

`["braemar", "open", "hwfd", "lwfd", "hh", "lh", "sheaf", "wob", "caber"]`. The nine event fields an athlete's result can carry on a [save](#save-the-score-sheet), in order. Unlike class names these are fixed object fields, not a free-text value — a save now refuses any property none of its objects expect (request, class or athlete level) with `400 Unsupported field '{name}' in ...`, listing the valid fields for that level, instead of silently dropping it.

### World records

`GET /api/world-records` · Token: **Read**

```json
[
  {
    "id": 94,
    "className": "Amateur Men Open",
    "event": "braemar",
    "wobStyle": null,
    "implementWeight": null,
    "implementWeightUnit": null,
    "valueMeters": 15.4559,
    "displayValue": "50' 8.5\"",
    "athleteId": null,
    "athleteName": "Jane Doe",
    "gameId": null,
    "gameName": null,
    "eventDate": "2025-07-19T00:00:00",
    "notes": null
  }
]
```

A null `implementWeight` means the class's usual implement. Compare records with `valueMeters`.

### Upcoming games

`GET /api/dashboard/upcoming-games` · Token: Optional

The next games, soonest first. `limit` is 4 by default, up to 20. The name is called `title` here.

### Top athletes

`GET /api/dashboard/top-athletes` · Token: Optional

`{"men": [{"id": 7001, "name": "John Doe", "points": "8592.66 pts", "photo": null}], "women": […]}`. `className` is `Pro` (default), `Amateur`, `Masters` or `Lightweight`; `year` is a season or `all`; `limit` is 5 by default, up to 50. `points` is text here.

## Playground

A private, temporary copy of the API for testing. Nothing in it reaches the live site. You can also use it in a browser at [control-tower.nasgascores.com](https://control-tower.nasgascores.com).

`POST /api/sandbox/start` · Token: Write

```json
{"sessionId": "sbx_…", "expiresInSeconds": 1800, "sessionNumber": 1, "maxSessions": 5, "sessionsLeft": 4}
```

Then send `X-Sandbox-Session: <sessionId>` instead of `X-Api-Key`, and the same calls run in the playground. It starts with one organization and no games, so create a game first. Ids there are not live ids.

- A session lasts 30 minutes. Each token has one: starting again returns the same session.
- Five sessions can be open at once. When all are in use you get a 503, with `Retry-After`.
- 401 means the session has ended. 403 means the playground doesn't have that endpoint.

`DELETE /api/sandbox` with your `X-Sandbox-Session` ends the session and frees its spot at once.

`GET /api/sandbox` · No token: how many sessions are left.

## Errors

An error is a 4xx or 5xx status, normally with `{"message": "…"}` saying what to fix.

| Status | Meaning |
|---|---|
| 400 | Something in the request is wrong. Read `message`. |
| 401 | The endpoint needs a token, or yours is wrong or revoked. The body may be empty. |
| 403 | The token lacks Read or Write, or you can't change that game. |
| 404 | No such game or athlete. |
| 409 | The score sheet you sent is out of date. Read it again. |
| 429 | Too many requests. Wait for the time in `Retry-After`. |
| 5xx | A problem on our side. Retry a `GET` after a pause. |

[Errors and retries](../guides/08-errors-and-retries.md) shows how to handle these.
