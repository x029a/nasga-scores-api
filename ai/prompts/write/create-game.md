# Create a game

Sets up a game and its classes, ready for results.

**Needs:** a token with Read and Write

```text
Use the NASGA Scores API. First read the guide: https://raw.githubusercontent.com/x029a/nasga-scores-api/main/ai/AGENTS.md
My token is in the NASGA_API_KEY environment variable.

Create the game I describe below.

1. Search GET /api/games?search=&year= in case it already exists. If it might, show me and stop.
2. Match the organization to a name in GET /api/organizations, and each class to one in GET /api/athletes/classes. Ask me about any that don't match.
3. Show me the details you'll send and the list of classes. Wait for my yes.
4. Send POST /api/games once. If it times out, search for the game before doing anything else.
5. Read GET /api/games/{id}/scores/bulk, add each class with an empty athletes list, and send the whole sheet back with PUT.
6. Read the game again and give me its link: https://nasgascores.com/event-details/{id}

Don't guess a missing date or place. Ask me.

Game: [name, dates, place, organization, links and classes]
```
