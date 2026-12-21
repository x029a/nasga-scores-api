# Saving results

The rules for `GET` and `PUT /api/games/{id}/scores/bulk`. For working code, see the [Save results guide](../guides/07-save-results.md).

> [!WARNING]
> The `PUT` replaces the whole game. **Every class and athlete you leave out is deleted.** Always start from a fresh `GET`.

## Steps

1. `GET /api/games/{id}/can-edit` to check your token can change the game.
2. `GET /api/games/{id}/scores/bulk` to read the sheet. Keep a copy.
3. Change it.
4. `PUT /api/games/{id}/scores/bulk` with the whole sheet.
5. Keep the ids in the answer, then read the sheet again to check it.

## The sheet

The `GET` answer and the `PUT` body have the same shape.

```json
{
  "gameId": 1234,
  "measurementSystem": "imperial",
  "classes": [
    {
      "id": 5123,
      "gameClassId": 5123,
      "className": "Amateur Men A",
      "isCustom": false,
      "notes": "",
      "weights": { "sheaf": 16 },
      "caber": { "lengthFt": 18.5, "weightLb": 110 },
      "athletes": [
        {
          "scoreId": 9001,
          "athleteId": 7001,
          "name": "Jane Doe",
          "place": "1st",
          "unplaced": false,
          "points": null,
          "braemar": "34' 2\"",
          "open": "41' 6\"",
          "hwfd": "38' 0\"",
          "lwfd": "72' 3\"",
          "hh": "98' 1\"",
          "lh": "121' 0\"",
          "sheaf": "26' 0\"",
          "wob": "15' 0\"",
          "caber": "12:00",
          "isPro": null
        }
      ]
    }
  ],
  "unlinkedResults": 0
}
```

### Classes

| Field | On save |
|---|---|
| `className` | **Identifies the class.** Use a name from `GET /api/athletes/classes`, or your own with `isCustom: true` (2 to 80 characters). |
| `isCustom` | `true` for a class the games named themselves, such as "Mens Titans". |
| `id`, `gameClassId` | Ignored. Send 0 for a new class. |
| `notes` | Shown with the class. `null` keeps them; `""` clears them. |
| `weights` | Implement weights in pounds. `null` keeps them; `{}` clears them. See [below](#implement-weights). |
| `caber` | `lengthFt` and `weightLb`, always feet and pounds. `null` keeps it; `{}` clears it. |
| `athletes` | In finishing order. |

### Athletes

| Field | On save |
|---|---|
| `scoreId` | The result's id. Send it back to keep the result; send `0` for a new one. |
| `athleteId` | The athlete's id, from `GET /api/athletes/search?q=`. With `0`, the name is matched exactly (ignoring case) or a new athlete is created. |
| `name` | Required. |
| `place` | Ignored. **The order of the list sets the places**: the first is 1st. Ties aren't kept. |
| `unplaced` | `true` lists the athlete without a place. |
| `points` | The games' own points for the day. `null` keeps what's stored. |
| `isPro` | Pro/Am classes only: whether they threw as a pro. |

`unlinkedResults` counts imported results that aren't in a class yet. Saving doesn't change them.

## Marks

Marks are text. `null` or `""` means no mark; use it for a foul or a pass.

| Events | Write | Examples |
|---|---|---|
| `braemar` `open` `hwfd` `lwfd` `hh` `lh` | A distance, in feet and inches or in metres with `m` | `34' 2"` `34-2` `34' 2.5"` `10.42m` |
| `sheaf` `wob` | The height cleared, written the same way | `26' 0"` `15-6` `4.72m` |
| `caber` | A clock reading if it turned; degrees if it didn't | `12:00` `11:30` `45°` `45deg` |

- **A bare number uses the game's units:** metres for a metric game, decimal feet otherwise. Write the units to be safe.
- **A bare 1 to 12 for the caber is refused,** because it could be a time or degrees. Write `11:00` or `11°`.
- **Marks come back tidied up.** You might send `34-2` and read `34' 2"`.

| Key | Event |
|---|---|
| `braemar` | Braemar stone |
| `open` | Open stone |
| `hwfd` | Heavy weight for distance |
| `lwfd` | Light weight for distance |
| `hh` | Heavy hammer |
| `lh` | Light hammer |
| `sheaf` | Sheaf toss |
| `wob` | Weight over bar |
| `caber` | Caber toss |

> [!NOTE]
> The score sheet says `hwfd` and `lwfd`. Game, athlete and leaderboard answers call the same events `hwd` and `lwd`.

## Implement weights

The class decides the implements. A NASGA class uses the standard weights below and can change only its sheaf: `"weights": {"sheaf": 16}`. A custom class can set any of them.

| Standard, in pounds | Braemar | Open | HWFD | LWFD | HH | LH | Sheaf | WOB |
|---|---|---|---|---|---|---|---|---|
| Men (Pro, Amateur) | 20–26 | 16–22 | 56 | 28 | 22 | 16 | 16/20 | 56 |
| Women | 12–18 | 8–12 | 28 | 14 | 16 | 12 | 12 | 28 |
| Masters men 40–59, lightweight men | 20–26 | 16–22 | 42 | 28 | 22 | 16 | 16 | 42 |
| Masters men 60+ | 20–26 | 16–22 | 35 | 21 | 16 | 12 | 12 | 35 |
| Masters women 40–59, lightweight women | 12–18 | 8–12 | 21 | 14 | 16 | 12 | 12 | 21 |
| Masters women 60+ | 12–18 | 8–12 | 14 | 9 | 12 | 8 | 10 | 14 |

Juniors have no standard set. Because weights differ, only compare marks within the same class.

## The answer

Classes and athletes come back in the order you sent them:

```json
{
  "message": "All scores saved via bulk operation",
  "classes": [
    { "id": 5123, "athletes": [{ "scoreId": 9001, "athleteId": 7001 }] }
  ]
}
```

Store both ids against your own records. Sending them next time updates the same results, and keeps two athletes with the same name apart.

## When a save is refused

**Nothing is saved** when you get one of these.

A mark that can't be read gives a `400` listing every problem:

```json
{
  "message": "1 mark couldn't be read, so nothing was saved: Amateur Men A › Jane Doe › caber \"11\".",
  "invalid": [
    {
      "className": "Amateur Men A",
      "name": "Jane Doe",
      "event": "caber",
      "value": "11",
      "reason": "A bare 1 to 12 could be a clock reading or degrees: write 11:00 or 11°."
    }
  ]
}
```

| Status | Usual cause | What to do |
|---|---|---|
| 400 | An unreadable mark, unknown class or `athleteId`, or the same `scoreId` twice | Fix what `message` says |
| 401 | No token, or a wrong or revoked one | Check `NASGA_API_KEY` |
| 403 | A read-only token, or a game you can't change | Check `can-edit` |
| 404 | No such game | Check the id |
| 409 | A `scoreId` isn't in this game any more | Read the sheet again and redo your change |
