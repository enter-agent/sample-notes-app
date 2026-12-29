# Sample notes app

A very small web app for trying things out: write a note, search your notes, delete one. Notes live in memory and are gone when the server stops.

It has no dependencies. You need Node 22 or newer.

```bash
npm start        # http://localhost:3000
npm test
```

## Files

- `src/notes.js`: the notes themselves
- `src/server.js`: the web server and its small API
- `public/`: the page
- `test/`: the tests

## API

| Request | Answer |
| --- | --- |
| `GET /api/notes?search=word` | the notes, newest first |
| `POST /api/notes` with `{ "text": "..." }` | the new note |
| `DELETE /api/notes/:id` | nothing |

This repository is a sample. Nobody maintains it, and it may be changed or reset at any time.
