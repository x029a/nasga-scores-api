# Errors and retries

The [clients](client) in these guides already do all of this. Use it as a checklist if you write your own.

## The rules

1. **Show the message.** Errors come with `{"message": "…"}` saying what to fix. A `401` can have an empty body.
2. **Retry only `GET`.** On a `429` or 5xx, wait and try again a few times. Use `Retry-After` if it's there.
3. **Don't repeat a `POST` or `PUT` blindly.** After a timeout, the change may have gone through. Read the game first.
4. **Check that you got JSON.** A mistyped path can answer `200` with a web page.
5. **Set a timeout.** 60 seconds is reasonable.
6. **Keep the `X-Request-Id`.** We can look up that exact request.

| Status | Retry? | What to do |
|---|---|---|
| 400 | No | Fix what `message` says |
| 401 | No | Check the token |
| 403 | No | Use a token with the right permission, on a game you can change |
| 404 | No | Check the id. For an athlete, look for `mergedInto`. |
| 409 | After re-reading | Read the score sheet again and redo your change |
| 429, 5xx | `GET` only | Wait, then try again |

## Handling an error

This looks up an athlete by id, and follows the new id if the record was combined with another.

### Python

```python
import sys

from nasga import NasgaError, get


def find_athlete(athlete_id):
    try:
        return get(f"/api/athletes/{athlete_id}")
    except NasgaError as error:
        if error.status == 404 and error.body.get("mergedInto"):
            return find_athlete(error.body["mergedInto"])
        raise


try:
    print(find_athlete(sys.argv[1])["athleteName"])
except NasgaError as error:
    sys.exit(str(error))
```

### TypeScript

```typescript
import { get, NasgaError, type Athlete } from './nasga.ts';

async function findAthlete(id: string | number): Promise<Athlete> {
  try {
    return await get<Athlete>(`/api/athletes/${id}`);
  } catch (error) {
    if (error instanceof NasgaError && error.status === 404 && error.body.mergedInto) {
      return findAthlete(error.body.mergedInto);
    }
    throw error;
  }
}

try {
  console.log((await findAthlete(process.argv[2] ?? '')).athleteName);
} catch (error) {
  if (!(error instanceof NasgaError)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
```

### Node.js

```javascript
import { get, NasgaError } from './nasga.mjs';

async function findAthlete(id) {
  try {
    return await get(`/api/athletes/${id}`);
  } catch (error) {
    if (error instanceof NasgaError && error.status === 404 && error.body.mergedInto) {
      return findAthlete(error.body.mergedInto);
    }
    throw error;
  }
}

try {
  console.log((await findAthlete(process.argv[2])).athleteName);
} catch (error) {
  if (!(error instanceof NasgaError)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
```

### C#

```csharp
using System.Text.Json.Nodes;

static async Task<JsonNode> FindAthleteAsync(string id)
{
    try
    {
        return await Nasga.GetAsync($"/api/athletes/{id}");
    }
    catch (NasgaException error) when (error.Status == 404 && (error.Body as JsonObject)?["mergedInto"] is { } newId)
    {
        return await FindAthleteAsync(newId.ToString());
    }
}

try
{
    Console.WriteLine((await FindAthleteAsync(args[0]))["athleteName"]);
    return 0;
}
catch (NasgaException error)
{
    Console.Error.WriteLine(error.Message);
    return 1;
}
```

## Being a good guest

- Make one request at a time, with a short pause between pages.
- Cache answers. Results from past seasons rarely change, and 10 minutes is fine for a game under way.
- Ask for bigger pages instead of making many small requests.
