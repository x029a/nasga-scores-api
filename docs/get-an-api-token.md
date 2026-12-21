# Get an API token

A token (the site calls it an **API key**) identifies you to the API. It starts with `nasg_`.

## Do you need one?

| To… | You need |
|---|---|
| Read games, results, athletes and rankings | No token |
| Read world records | A token with **Read** |
| Create games or change results | A token with **Read** and **Write** |

Even for public data a token is worth having: every answer then carries an `X-Request-Id` we can look up if something goes wrong.

## Make a token

1. Sign in at [nasgascores.com](https://nasgascores.com/login?next=%2Fdeveloper%23keys). If you don't have an account, create one there first.
2. Open **[nasgascores.com/developer#keys](https://nasgascores.com/developer#keys)**.
3. Give the key a name that says what it's for, such as "Club website".
4. Choose its permissions:
   - **Read** is enough for anything that only looks things up.
   - Add **Write** only if it will create games or save results. Keep Read ticked too, because saving starts with reading.
5. Select **Generate Key**.
6. **Copy the key now.** It's shown once and can't be shown again. If you lose it, revoke it and make another.

You can have up to 10 active keys. Make one for each app or assistant, so you can revoke one without breaking the others.

## Store it

Put the token in an environment variable called `NASGA_API_KEY`. Every example here reads it from there.

macOS or Linux:

```bash
export NASGA_API_KEY="nasg_your_key_here"
```

Windows PowerShell:

```powershell
$env:NASGA_API_KEY = "nasg_your_key_here"
```

These last until you close the terminal. For an app, use your host's secret settings, or a `.env` file listed in `.gitignore`.

## Check it works

```bash
curl -i "https://nasgascores.com/api/world-records" -H "X-Api-Key: $NASGA_API_KEY"
```

- `200` and a list of records: it works.
- `401`: the key is missing, mistyped or revoked.
- `403`: the key doesn't have Read permission.

## What a token can do

A token **acts as you**. Anything you can do on the site through the API, a program holding your write token can do too, and the changes are recorded under your name. So:

- Treat it like a password. Never put it in browser code, a public repository, a URL or a screenshot.
- Use a read-only key unless the job is changing something.
- To check whether your key can change a game, call [`GET /api/games/{id}/can-edit`](api-reference.md#check-if-you-can-change-a-game).

## If a token leaks

Go to [your keys](https://nasgascores.com/developer#keys) and revoke it. It stops working at once. Then make a new one and update your app. If it had Write permission, check your games for changes you didn't make.
