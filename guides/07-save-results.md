# Save results

Correct a mark and add an athlete to a game you manage. You need a token with **Read and Write**.

> [!WARNING]
> Saving **replaces every result** in the game. A class or athlete you don't send back is deleted. These examples read the whole sheet and change only what they need to.

They change the live site, so they only show the changes until you add `--save`. Before saving, they write the original sheet to `sheet-before.json`.

What each one does:

1. Checks your token can change the game.
2. Reads the score sheet.
3. Sets the first athlete's heavy hammer in the class you name, and adds "Sam Roe" in last place.
4. Shows the changes, and with `--save` sends the whole sheet back.
5. Reports any mark that couldn't be read, or the new athlete's ids.

Run it with the game's id and a class that already has results: `python example.py 1234 "Amateur Men A"`.

## Python

```python
import json
import sys

from nasga import NasgaError, get, put

game_id, class_name = sys.argv[1], sys.argv[2]
if not get(f"/api/games/{game_id}/can-edit")["canEdit"]:
    sys.exit("Your token can't change this game.")

path = f"/api/games/{game_id}/scores/bulk"
sheet = get(path)
with open("sheet-before.json", "w", encoding="utf-8") as backup:
    json.dump(sheet, backup, indent=2, ensure_ascii=False)

index = next((i for i, c in enumerate(sheet["classes"]) if c["className"] == class_name), None)
if index is None or not sheet["classes"][index]["athletes"]:
    sys.exit(f"{class_name} has no results at this game.")
athletes = sheet["classes"][index]["athletes"]

first = athletes[0]
print(f"{first['name']}, heavy hammer: {first['hh']} -> 83' 0\"")
first["hh"] = "83' 0\""

# scoreId 0 is a new result. athleteId 0 matches the exact name, or adds a new athlete.
athletes.append({"scoreId": 0, "athleteId": 0, "name": "Sam Roe", "hh": "79' 4\"", "caber": "11:30"})
print("Sam Roe: new, in last place")

if "--save" not in sys.argv:
    print("Nothing saved. Add --save to save it.")
    sys.exit()

try:
    answer = put(path, sheet)
except NasgaError as error:
    print(f"Nothing was saved. {error}")
    for mark in error.body.get("invalid", []):
        print(f"  {mark['className']}, {mark['name']}, {mark['event']} \"{mark['value']}\": {mark['reason']}")
    sys.exit(1)

# The answer is in the order you sent. Keep these ids for next time.
new = answer["classes"][index]["athletes"][-1]
print(f"Saved. Sam Roe is athlete {new['athleteId']}, result {new['scoreId']}.")
```

## TypeScript

```typescript
import { writeFile } from 'node:fs/promises';
import { get, put, NasgaError, type SaveAnswer, type ScoreSheet } from './nasga.ts';

const [gameId, className] = process.argv.slice(2);
const { canEdit } = await get<{ canEdit: boolean }>(`/api/games/${gameId}/can-edit`);
if (!canEdit) throw new Error("Your token can't change this game.");

const path = `/api/games/${gameId}/scores/bulk`;
const sheet = await get<ScoreSheet>(path);
await writeFile('sheet-before.json', JSON.stringify(sheet, null, 2));

const index = sheet.classes.findIndex((c) => c.className === className);
const athletes = sheet.classes[index]?.athletes;
const first = athletes?.[0];
if (!athletes || !first) throw new Error(`${className} has no results at this game.`);

console.log(`${first.name}, heavy hammer: ${first.hh} -> 83' 0"`);
first.hh = `83' 0"`;

// scoreId 0 is a new result. athleteId 0 matches the exact name, or adds a new athlete.
athletes.push({ scoreId: 0, athleteId: 0, name: 'Sam Roe', hh: `79' 4"`, caber: '11:30' });
console.log('Sam Roe: new, in last place');

if (process.argv.includes('--save')) {
  try {
    const answer = await put<SaveAnswer>(path, sheet);
    // The answer is in the order you sent. Keep these ids for next time.
    const added = answer.classes[index]?.athletes.at(-1);
    console.log(`Saved. Sam Roe is athlete ${added?.athleteId}, result ${added?.scoreId}.`);
  } catch (error) {
    if (!(error instanceof NasgaError)) throw error;
    console.error(`Nothing was saved. ${error.message}`);
    for (const mark of error.body.invalid ?? []) {
      console.error(`  ${mark.className}, ${mark.name}, ${mark.event} "${mark.value}": ${mark.reason}`);
    }
    process.exitCode = 1;
  }
} else {
  console.log('Nothing saved. Add --save to save it.');
}
```

## Node.js

```javascript
import { writeFile } from 'node:fs/promises';
import { get, put, NasgaError } from './nasga.mjs';

const [gameId, className] = process.argv.slice(2);
const { canEdit } = await get(`/api/games/${gameId}/can-edit`);
if (!canEdit) throw new Error("Your token can't change this game.");

const path = `/api/games/${gameId}/scores/bulk`;
const sheet = await get(path);
await writeFile('sheet-before.json', JSON.stringify(sheet, null, 2));

const index = sheet.classes.findIndex((c) => c.className === className);
const athletes = sheet.classes[index]?.athletes;
if (!athletes?.length) throw new Error(`${className} has no results at this game.`);

const [first] = athletes;
console.log(`${first.name}, heavy hammer: ${first.hh} -> 83' 0"`);
first.hh = `83' 0"`;

// scoreId 0 is a new result. athleteId 0 matches the exact name, or adds a new athlete.
athletes.push({ scoreId: 0, athleteId: 0, name: 'Sam Roe', hh: `79' 4"`, caber: '11:30' });
console.log('Sam Roe: new, in last place');

if (process.argv.includes('--save')) {
  try {
    const answer = await put(path, sheet);
    // The answer is in the order you sent. Keep these ids for next time.
    const added = answer.classes[index].athletes.at(-1);
    console.log(`Saved. Sam Roe is athlete ${added.athleteId}, result ${added.scoreId}.`);
  } catch (error) {
    if (!(error instanceof NasgaError)) throw error;
    console.error(`Nothing was saved. ${error.message}`);
    for (const mark of error.body.invalid ?? []) {
      console.error(`  ${mark.className}, ${mark.name}, ${mark.event} "${mark.value}": ${mark.reason}`);
    }
    process.exitCode = 1;
  }
} else {
  console.log('Nothing saved. Add --save to save it.');
}
```

## C#

```csharp
using System.Text.Json.Nodes;

var (gameId, className) = (args[0], args[1]);
if (!(bool)(await Nasga.GetAsync($"/api/games/{gameId}/can-edit"))["canEdit"]!)
    throw new Exception("Your token can't change this game.");

var path = $"/api/games/{gameId}/scores/bulk";
var sheet = await Nasga.GetAsync(path);
await File.WriteAllTextAsync("sheet-before.json", sheet.ToString());

var classes = sheet["classes"]!.AsArray();
var index = classes.ToList().FindIndex(c => (string?)c!["className"] == className);
if (index < 0 || classes[index]!["athletes"]!.AsArray().Count == 0)
    throw new Exception($"{className} has no results at this game.");
var athletes = classes[index]!["athletes"]!.AsArray();

var first = athletes[0]!;
Console.WriteLine($"{first["name"]}, heavy hammer: {first["hh"]} -> 83' 0\"");
first["hh"] = "83' 0\"";

// scoreId 0 is a new result. athleteId 0 matches the exact name, or adds a new athlete.
athletes.Add(new JsonObject { ["scoreId"] = 0, ["athleteId"] = 0, ["name"] = "Sam Roe", ["hh"] = "79' 4\"", ["caber"] = "11:30" });
Console.WriteLine("Sam Roe: new, in last place");

if (!args.Contains("--save"))
{
    Console.WriteLine("Nothing saved. Add --save to save it.");
    return 0;
}

try
{
    var answer = await Nasga.PutAsync(path, sheet);
    // The answer is in the order you sent. Keep these ids for next time.
    var added = answer["classes"]![index]!["athletes"]!.AsArray()[^1]!;
    Console.WriteLine($"Saved. Sam Roe is athlete {added["athleteId"]}, result {added["scoreId"]}.");
    return 0;
}
catch (NasgaException error)
{
    Console.WriteLine($"Nothing was saved. {error.Message}");
    if ((error.Body as JsonObject)?["invalid"] is JsonArray invalid)
        foreach (var mark in invalid)
            Console.WriteLine($"  {mark!["className"]}, {mark["name"]}, {mark["event"]} \"{mark["value"]}\": {mark["reason"]}");
    return 1;
}
```

## Common changes

| To… | Do this |
|---|---|
| Change a place | Move the athlete within `athletes`. The first is 1st. |
| List someone without a place | Set `"unplaced": true` |
| Remove a result | Take the athlete out of the list |
| Add a class | Add `{"className": "Amateur Men B", "isCustom": false, "athletes": [...]}` to `classes` — `className` must be one of [`GET /api/classes`](05-reference-data.md) unless `isCustom` |
| Use the right athlete when names are shared | Find their id with [search](04-athletes.md) and send it as `athleteId` |

A property none of these objects expect — a typo, or a made-up event like `"goofyBalls"` — is refused with `400 Unsupported field '{name}' in ...`, listing the valid fields for that level (request, class or athlete), instead of being silently dropped. See [events](05-reference-data.md) for the nine fields an athlete's result can carry.

## Undoing a save

There's no undo in the API. Results you removed get new ids if you add them again, so the safest way back is to put the old marks into a fresh sheet. `sheet-before.json` has them.

For how to write marks, implement weights and every field, see [Saving results](../docs/saving-results.md).

**Next:** [Errors and retries](08-errors-and-retries.md)
