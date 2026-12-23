# GraphQL Workshop

A hands-on GraphQL workshop. The game in `game/` has seven short levels, one per topic, and runs against
**MusicShelf**, a small music API in `src/` (playlists, tracks, artists) with both GraphQL and REST.

Everything runs locally on your laptop with Docker, no accounts and no internet needed during the workshop.

## Before the workshop

1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) (on Linux, Docker Engine works too).
2. Clone this repository.
3. Start the game once:
   - **macOS / Linux:** run `./start.sh` in a terminal
   - **Windows:** double-click `start.cmd`

The script starts Docker if it isn't running, builds and starts everything, and opens the game in your browser.
The first time takes a few minutes because Docker downloads the base images. When Hexa says **Setup OK!**, you're
ready.

Right before the workshop we ask you to run `git pull` and the start script again.

## During the workshop

| What | Where |
| --- | --- |
| The game | http://localhost:3001 |
| The API (GraphQL) | http://localhost:4000/graphql |

Each level opens with a **codeword**, and codewords only come from our slides. Digging them out of the repo, or
asking an AI to do it, is against the rules.

To stop everything: `./start.sh stop` (macOS / Linux) or `start.cmd stop` (Windows).

## If something doesn't work

- **"Port is already in use":** another program uses port 3001 or 4000. Close it and run the script again.
- **Docker doesn't start:** open Docker Desktop by hand, wait until it says it's running, then run the script again.
- **The game shows "The API doesn't answer":** run the start script again. Still broken? Ask us, or play together
  with your neighbour.
- **Logs:** `docker compose logs game` and `docker compose logs api`.

## Without Docker (for us, while developing)

Needs Node.js 24 or newer.

```sh
npm install
npm start                       # the API on :4000

cd game
npm install
npm run dev                     # the game on :5173, talks to the API on :4000
```

`npm test` in `game/` checks that every line Hexa says about GraphQL names its source on graphql.org.
The **Sources** button in the game lists all of them.

For the projector: open the game with `?presenter` for bigger text and a button that ends the final quiz early.

## Credits

Fonts: Pixelify Sans, Press Start 2P and JetBrains Mono, all under the SIL Open Font License 1.1
(licenses in `game/public/fonts/`). The pixel art and sounds were made for this workshop.
