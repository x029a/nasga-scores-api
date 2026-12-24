# World records, organizations, supported classes and events

World records need a token with Read permission: see [Get an API token](../docs/get-an-api-token.md). Organizations, classes and events don't.

- `GET /api/world-records` gives every record by class, event and implement weight.
- `GET /api/organizations` gives the sanctioning organizations, for a game's `organization` field.
- `GET /api/classes` gives every class name a write endpoint (like [saving results](07-save-results.md)) will accept. Not the same as [Class names](../docs/api-reference.md#class-names) (`/api/athletes/classes`), which only lists classes that already have a recorded score.
- `GET /api/events` gives the nine event fields an athlete's result can carry on a save. Unlike class names these are fixed object fields, not a free-text value — a [save](07-save-results.md) now refuses any property it doesn't recognize instead of silently dropping it.

## Python

```python
from nasga import get

for record in get("/api/world-records"):
    if record["event"] == "caber":
        continue
    print(f"{record['className']}, {record['event']}: {record['displayValue']} by {record['athleteName']}")

names = [org["name"] for org in get("/api/organizations")]
print(f"\n{len(names)} organizations, including {', '.join(names[:3])}")

classes = get("/api/classes")
print(f"{len(classes)} supported classes, including {', '.join(classes[:3])}")

events = get("/api/events")
print(f"Event fields: {', '.join(events)}")
```

## TypeScript

```typescript
import { get, type Organization, type WorldRecord } from './nasga.ts';

for (const record of await get<WorldRecord[]>('/api/world-records')) {
  if (record.event === 'caber') continue;
  console.log(`${record.className}, ${record.event}: ${record.displayValue} by ${record.athleteName}`);
}

const names = (await get<Organization[]>('/api/organizations')).map((org) => org.name);
console.log(`\n${names.length} organizations, including ${names.slice(0, 3).join(', ')}`);

const classes = await get<string[]>('/api/classes');
console.log(`${classes.length} supported classes, including ${classes.slice(0, 3).join(', ')}`);

const events = await get<string[]>('/api/events');
console.log(`Event fields: ${events.join(', ')}`);
```

## Node.js

```javascript
import { get } from './nasga.mjs';

for (const record of await get('/api/world-records')) {
  if (record.event === 'caber') continue;
  console.log(`${record.className}, ${record.event}: ${record.displayValue} by ${record.athleteName}`);
}

const names = (await get('/api/organizations')).map((org) => org.name);
console.log(`\n${names.length} organizations, including ${names.slice(0, 3).join(', ')}`);

const classes = await get('/api/classes');
console.log(`${classes.length} supported classes, including ${classes.slice(0, 3).join(', ')}`);

const events = await get('/api/events');
console.log(`Event fields: ${events.join(', ')}`);
```

## C#

```csharp
foreach (var record in (await Nasga.GetAsync("/api/world-records")).AsArray())
{
    if ((string?)record!["event"] == "caber") continue;
    Console.WriteLine($"{record["className"]}, {record["event"]}: {record["displayValue"]} by {record["athleteName"]}");
}

var names = (await Nasga.GetAsync("/api/organizations")).AsArray().Select(o => (string)o!["name"]!).ToList();
Console.WriteLine($"\n{names.Count} organizations, including {string.Join(", ", names.Take(3))}");

var classes = (await Nasga.GetAsync("/api/classes")).AsArray().Select(c => (string)c!).ToList();
Console.WriteLine($"{classes.Count} supported classes, including {string.Join(", ", classes.Take(3))}");

var events = (await Nasga.GetAsync("/api/events")).AsArray().Select(e => (string)e!).ToList();
Console.WriteLine($"Event fields: {string.Join(", ", events)}");
```

## Tips

- One class and event can have several records, one for each `implementWeight`. Null means the class's usual implement.
- Compare marks with `valueMeters`, and show people `displayValue`.
- `athleteId` is null when the record holder isn't in NASGA Scores.
- `/api/classes` doesn't include Masters World Championship age-group classes (e.g. `Masters Men 45-49`) — those are restricted to specific organizations' games.
- A [save](07-save-results.md) that sends a property none of its objects expect (a typo, or a made-up event) is refused with `400 Unsupported field`, listing the valid fields for that level — it's never silently dropped anymore.

**Next:** [Create and update a game](06-manage-games.md)
