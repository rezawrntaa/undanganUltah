# Reva's Sweet 17th Invitation

An interactive birthday invitation with RSVP and a wall of wishes.

## Run it

Needs [Node.js](https://nodejs.org) 22.9 or newer. There is nothing to install.

```
npm start      # then open http://localhost:3000
npm run dev    # same, but restarts when backend files change
npm test       # backend tests
```

Opening `frontend/index.html` by double-clicking does not work: the page needs the server.

## Structure

```
frontend/
  index.html
  css/
    base/         colors, defaults, animations
    components/   buttons, music player, guest dialog, effects
    sections/     one file per section of the page
  js/
    main.js       starts everything
    config.js     event date, outfit colors
    components/   one file per feature
    services/     calls to the backend
    utils/        small helpers
  assets/audio/   background music
backend/
  server.js       entry point
  src/
    app.js        request handling
    routes/       API endpoints
    services/     RSVP validation and storage
    middleware/   static files, rate limiting
    utils/        HTTP helpers
  data/           guest responses (never committed)
  tests/
```

## Music

The player expects `frontend/assets/audio/Portrait_in_Ivory.mp3`.

## Personal links

Add `?to=` to fill in a guest's name: `http://localhost:3000/?to=Dina`

## Change the event

Edit the date in `frontend/js/config.js` (countdown and calendar) and the visible text in `frontend/index.html`.

## Guest responses

Responses are saved in `backend/data/rsvps.json`. To read them from a deployed site, set `ADMIN_TOKEN` (see `.env.example`), then:

```
curl -H "Authorization: Bearer YOUR_TOKEN" https://your-site/api/rsvps
```

| Endpoint | Purpose |
| --- | --- |
| `POST /api/rsvps` | Send or update an RSVP |
| `GET /api/rsvps` | Full guest list, needs the admin token |
| `GET /api/wishes` | Public wishes: name, message and outfit color |

## Publish

Use a host that runs Node.js and keeps files on disk, and start it with `npm start`. On hosts without a persistent disk, responses are lost on every restart. Behind a hosting proxy, set `TRUST_PROXY=1`.

GitHub Pages can only serve the `frontend` folder, so RSVP and wishes will not work there.
