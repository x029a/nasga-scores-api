# World records and organizations

World records need a token with Read permission: see [Get an API token](../docs/get-an-api-token.md). Organizations don't.

- `GET /api/world-records` gives every record by class, event and implement weight.
- `GET /api/organizations` gives the sanctioning organizations, for a game's `organization` field.

## Python

```python
from nasga import get

for record in get("/api/world-records"):
    if record["event"] == "caber":
        continue
    print(f"{record['className']}, {record['event']}: {record['displayValue']} by {record['athleteName']}")

names = [org["name"] for org in get("/api/organizations")]
print(f"\n{len(names)} organizations, including {', '.join(names[:3])}")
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
```

## Tips

- One class and event can have several records, one for each `implementWeight`. Null means the class's usual implement.
- Compare marks with `valueMeters`, and show people `displayValue`.
- `athleteId` is null when the record holder isn't in NASGA Scores.

**Next:** [Create and update a game](06-manage-games.md)
