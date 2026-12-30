# Create and update a game

You need a token with **Read and Write**. These examples change the live site, so they only show what they'd send until you add `--save`.

## Create a game

`POST /api/games` creates a game and makes you its admin. It needs a name, a city and a country; a US state or Canadian province can stand in for the country. Then add classes and results with [Save results](07-save-results.md).

### Python

```python
import json
import sys

from nasga import post

details = {
    "eventName": "Example Highland Games",
    "startDate": "2027-06-12T09:00:00",
    "endDate": "2027-06-13T17:00:00",
    "city": "Austin",
    "state": "TX",
    "country": "United States",
    "websiteUrl": "https://example.com",
}
print(json.dumps(details, indent=2))

if "--save" in sys.argv:
    game = post("/api/games", details)
    print(f"Created: https://nasgascores.com/event-details/{game['id']}")
else:
    print("Nothing sent. Add --save to create it.")
```

### TypeScript

```typescript
import { post, type GameDetails, type GameSaved } from './nasga.ts';

const details: GameDetails = {
  eventName: 'Example Highland Games',
  startDate: '2027-06-12T09:00:00',
  endDate: '2027-06-13T17:00:00',
  city: 'Austin',
  state: 'TX',
  country: 'United States',
  websiteUrl: 'https://example.com',
};
console.log(details);

if (process.argv.includes('--save')) {
  const game = await post<GameSaved>('/api/games', details);
  console.log(`Created: https://nasgascores.com/event-details/${game.id}`);
} else {
  console.log('Nothing sent. Add --save to create it.');
}
```

### Node.js

```javascript
import { post } from './nasga.mjs';

const details = {
  eventName: 'Example Highland Games',
  startDate: '2027-06-12T09:00:00',
  endDate: '2027-06-13T17:00:00',
  city: 'Austin',
  state: 'TX',
  country: 'United States',
  websiteUrl: 'https://example.com',
};
console.log(details);

if (process.argv.includes('--save')) {
  const game = await post('/api/games', details);
  console.log(`Created: https://nasgascores.com/event-details/${game.id}`);
} else {
  console.log('Nothing sent. Add --save to create it.');
}
```

### C#

```csharp
using System.Text.Json.Nodes;

var details = new JsonObject
{
    ["eventName"] = "Example Highland Games",
    ["startDate"] = "2027-06-12T09:00:00",
    ["endDate"] = "2027-06-13T17:00:00",
    ["city"] = "Austin",
    ["state"] = "TX",
    ["country"] = "United States",
    ["websiteUrl"] = "https://example.com",
};
Console.WriteLine(details);

if (args.Contains("--save"))
{
    var game = await Nasga.PostAsync("/api/games", details);
    Console.WriteLine($"Created: https://nasgascores.com/event-details/{game["id"]}");
}
else Console.WriteLine("Nothing sent. Add --save to create it.");
```

> [!IMPORTANT]
> If creating a game times out, look for it with `GET /api/games?search=` before trying again. A repeat creates a second one.

## Update a game's details

`PUT /api/games/{id}` **replaces** the details, so a field you leave out is cleared. Read the game, copy everything over, then change what you want. Results aren't affected.

Some names differ between reading and saving, and `externalLinks` is read as text but sent as a list. These examples handle both. They leave out the photo, administrators and classes, which keeps them as they are.

They set the registration link of the game whose id you give.

### Python

```python
import json
import sys

from nasga import get, put

game_id = sys.argv[1]
if not get(f"/api/games/{game_id}/can-edit")["canEdit"]:
    sys.exit("Your token can't change this game.")

game = get(f"/api/games/{game_id}")
same = ["endDate", "city", "state", "zip", "country", "measurementSystem", "description",
        "websiteUrl", "registrationUrl", "organization", "allowAllNasga"]
details = {name: game[name] for name in same}
details.update({
    "eventName": game["name"],
    "startDate": game["date"],
    "streetAddress": game["address"],
    "externalLinks": json.loads(game["externalLinks"]) if game["externalLinks"] else None,
})

print("Registration link was:", details["registrationUrl"])
details["registrationUrl"] = "https://example.com/register"
print("Registration link will be:", details["registrationUrl"])

if "--save" in sys.argv:
    print(put(f"/api/games/{game_id}", details)["message"])
else:
    print("Nothing sent. Add --save to update it.")
```

### TypeScript

```typescript
import { get, put, type Game, type GameDetails, type GameSaved } from './nasga.ts';

const gameId = process.argv[2];
const { canEdit } = await get<{ canEdit: boolean }>(`/api/games/${gameId}/can-edit`);
if (!canEdit) throw new Error("Your token can't change this game.");

const game = await get<Game>(`/api/games/${gameId}`);
const details: GameDetails = {
  eventName: game.name ?? '',
  startDate: game.date,
  endDate: game.endDate,
  streetAddress: game.address,
  city: game.city,
  state: game.state,
  zip: game.zip,
  country: game.country,
  measurementSystem: game.measurementSystem,
  description: game.description,
  websiteUrl: game.websiteUrl,
  registrationUrl: game.registrationUrl,
  organization: game.organization,
  allowAllNasga: game.allowAllNasga,
  externalLinks: game.externalLinks ? JSON.parse(game.externalLinks) : null,
};

console.log('Registration link was:', details.registrationUrl);
details.registrationUrl = 'https://example.com/register';
console.log('Registration link will be:', details.registrationUrl);

if (process.argv.includes('--save')) {
  console.log((await put<GameSaved>(`/api/games/${gameId}`, details)).message);
} else {
  console.log('Nothing sent. Add --save to update it.');
}
```

### Node.js

```javascript
import { get, put } from './nasga.mjs';

const gameId = process.argv[2];
const { canEdit } = await get(`/api/games/${gameId}/can-edit`);
if (!canEdit) throw new Error("Your token can't change this game.");

const game = await get(`/api/games/${gameId}`);
const details = {
  eventName: game.name,
  startDate: game.date,
  endDate: game.endDate,
  streetAddress: game.address,
  city: game.city,
  state: game.state,
  zip: game.zip,
  country: game.country,
  measurementSystem: game.measurementSystem,
  description: game.description,
  websiteUrl: game.websiteUrl,
  registrationUrl: game.registrationUrl,
  organization: game.organization,
  allowAllNasga: game.allowAllNasga,
  externalLinks: game.externalLinks ? JSON.parse(game.externalLinks) : null,
};

console.log('Registration link was:', details.registrationUrl);
details.registrationUrl = 'https://example.com/register';
console.log('Registration link will be:', details.registrationUrl);

if (process.argv.includes('--save')) {
  console.log((await put(`/api/games/${gameId}`, details)).message);
} else {
  console.log('Nothing sent. Add --save to update it.');
}
```

### C#

```csharp
using System.Text.Json.Nodes;

var gameId = args[0];
if (!(bool)(await Nasga.GetAsync($"/api/games/{gameId}/can-edit"))["canEdit"]!)
    throw new Exception("Your token can't change this game.");

var game = await Nasga.GetAsync($"/api/games/{gameId}");
var details = new JsonObject
{
    ["eventName"] = game["name"]?.DeepClone(),
    ["startDate"] = game["date"]?.DeepClone(),
    ["streetAddress"] = game["address"]?.DeepClone(),
    ["externalLinks"] = (string?)game["externalLinks"] is { Length: > 0 } links ? JsonNode.Parse(links) : null,
};
string[] same = ["endDate", "city", "state", "zip", "country", "measurementSystem", "description",
    "websiteUrl", "registrationUrl", "organization", "allowAllNasga"];
foreach (var name in same) details[name] = game[name]?.DeepClone();

Console.WriteLine($"Registration link was: {details["registrationUrl"]}");
details["registrationUrl"] = "https://example.com/register";
Console.WriteLine($"Registration link will be: {details["registrationUrl"]}");

if (args.Contains("--save"))
    Console.WriteLine((await Nasga.PutAsync($"/api/games/{gameId}", details))["message"]);
else Console.WriteLine("Nothing sent. Add --save to update it.");
```

## Tips

- For the US, Canada and Australia, `state` must be a real state or province, such as `TX` or `Texas`.
- To set a photo, send `photo` as a data URL. Leave it out to keep the current one.
- A token can't delete a game, claim one, or change an existing game's administrators. Do those on the website.

**Next:** [Save results](07-save-results.md)
