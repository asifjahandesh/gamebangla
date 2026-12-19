# GameBangla

All the classic phone games in one place - 49 playable recreations from the old button-phone era, free in the browser with a live leaderboard. Green LCD screens, chunky pixels, keypad controls and beep sounds included.

Live site: https://gamebangla.pages.dev

These are fan recreations inspired by classic phone games, written with original code and original pixel art. Not affiliated with Nokia, and no original code, ROMs, sprites or logos are used. Downloadable third-party Java games and operator or region one-off variants are out of scope.

## Games (49)

### Monochrome era (17)

- **Snake Classic** - known on Nokia 6110 / 3210. The first phone snake. Eat, grow, do not bite yourself.
- **Logic** - known on Nokia 5110. Crack the secret 4-peg colour code in 10 guesses.
- **Rotation** - known on Nokia 3210. Rotate blocks of four numbers back into order.
- **Snake II** - known on Nokia 3310. Mazes, bonus items and rising speed, 3310 style.
- **Space Shooter** - known on Nokia 3310. Side-scrolling shooter. Blast the waves, dodge the rocks.
- **Bantumi** - known on Nokia 3310. Mancala against the phone. Collect the most seeds.
- **Pairs Memory** - known on Nokia 3310. Flip cards and match all the pairs from memory.
- **Bumper** - known on Nokia 3410. Pinball on a tiny screen. Keep the ball alive.
- **Link5** - known on Nokia 3410. Drop tokens and link five in a row before the phone.
- **Munkiki's Castles** - known on Nokia 3410. Grid castle adventure. Grab keys, dodge guards, escape.
- **Nature Park** - known on Nokia 5510. Guide animals to water while avoiding the ranger.
- **Millennium Mission** - known on Nokia 5510. Top-down mission shooter. Clear each room of bots.
- **Canal Control** - known on Nokia 3410 / 3510. Rotate canal pieces so water flows to the field.
- **Mobile Soccer** - known on Nokia 3510i. Tiny football. Dribble past defenders and score.
- **Space Impact II** - known on Nokia 3510. Harder shooter mode with a boss ship at the end.
- **Kart Racing** - known on Nokia 3510. Kart laps against the clock, dodge the cones.
- **Dance 2 Music** - known on Nokia 3510. Hit the arrows on the beat of the beeps.

### Ultrabasic era (7)

- **Snake Xenzia** - known on Nokia 1110 / 1600. Colour snake with special fruit and obstacles.
- **Pocket Carrom** - known on Nokia 1110 / 1600. Flick the striker and pocket the carrom coins.
- **Dice Games** - known on Nokia 1110 / 1600. Roll five dice, hold the good ones, chase combos.
- **Cricket Cup** - known on Nokia 1110 / 1600. Timing batting. Smash fours and sixes, guard your wicket.
- **Soccer League** - known on Nokia 1600. Penalty shootout. Aim, shoot, beat the keeper.
- **Rapid Roll** - known on Nokia 1112 / 1600. Fall from platform to platform, never touch the spikes.
- **Adventure Quiz** - known on Nokia 1600. General knowledge quiz trek, 10 questions.

### Series 40 era (16)

- **Bounce** - known on Nokia 6610 / 7210. Roll the red ball through the hoops to the exit.
- **Triple Pop** - known on Nokia 7210 / 7250. Swap gems, match three, pop them before time runs out.
- **Beach Rally** - known on Nokia 6610. Top-down beach racing. Dodge cars, grab flags.
- **Beach Rally II** - known on Nokia 6230. Faster rally mode with a winding beach track.
- **Bowling** - known on Nokia 6610. Aim, set power, knock down all ten pins.
- **Golf** - known on Nokia 6230. Mini golf, three holes, fewest strokes wins.
- **Puzzle Chess** - known on Nokia 6230. Knight puzzle. Capture every pawn in limited moves.
- **Phantom Spider** - known on Nokia 5100. Climb the web, catch flies, dodge the phantom.
- **Club Pinball** - known on Nokia 5100 / 6100. Colour pinball table with ramps and targets.
- **Solitaire** - known on Nokia 6230i. Klondike patience, simplified for the keypad.
- **Street Racer** - known on Nokia 3220. Night street racing through traffic.
- **Backgammon** - known on Nokia 6230. Race your checkers home against the phone.
- **Trail Biker** - known on Nokia 6610. Hill-climb biking. Balance, jump, do not flip.
- **Opposite** - known on Nokia 6230i. Reversi. Flip the board to your colour.
- **Sky Diver** - known on Nokia 3220. Freefall, dodge planes, open the parachute in time.
- **Adventure Race** - known on Nokia 3220. Run, jump and swim through the adventure course.

### Later Phones era (9)

- **Sudoku** - known on Nokia X2-00. Classic 9x9 number puzzle, easy grid.
- **City Bloxx** - known on Nokia X2-00. Stack swinging blocks into the tallest tower.
- **Diamond Rush** - known on Nokia X2-00. Explore the temple grid, collect diamonds, escape.
- **Brain Champion** - known on Nokia X2-00. Maths and logic brain training rounds.
- **Snake III** - known on Nokia X2-00. Colour snake with levels, walls and bonus stars.
- **Bounce Tales** - known on Nokia 5130 / X2-00. Story bounce mode. Change shape, solve the level.
- **Block'd** - known on Nokia X2-00. Slide the red block out of the jammed board.
- **Rally 3D** - known on Nokia X2-00. Pseudo-3D rally driving, simplified.
- **Dance Delight** - known on Nokia 6300. Dance floor rhythm mode with combo scoring.

## How to play

- Pick a game from the catalog, filter by era, or search by name or model
- Controls: on-screen phone keypad (2/4/6/8 move, 5 or OK acts), keyboard arrows plus space, swipe on the screen, and tap for board games
- After a game ends, save your score with your name to the leaderboard

## Tech

- Cloudflare Pages for hosting, Pages Functions for the API
- Cloudflare D1 database `gamebangla-db`, bound as `DB`, with `games` and `scores` tables
- API: `GET /api/games`, `GET /api/scores` (optional `?game=snake-ii&limit=20`), `POST /api/scores`
- No build step and no dependencies - the `public` folder is served as is

## Project layout

- `public/core.js` - catalog, phone frame, input, leaderboard
- `public/games-mono.js` - monochrome era games and shared engines
- `public/games-ultra.js` - ultrabasic era games
- `public/games-color.js` - Series 40 colour era games
- `public/games-later.js` - later feature phone games
- `functions/api/` - API endpoints (`games.js`, `scores.js`)
- `migrations/` - database schema and seed data for all 49 games
- `wrangler.toml` - Pages and D1 binding config

## Run locally

```bash
npx wrangler pages dev public
npx wrangler d1 migrations apply gamebangla-db --local
```

## Deploy

The Cloudflare Pages project `gamebangla` serves the `public` folder with the D1 binding `DB`. If the project is connected to this GitHub repo, every push to `main` deploys automatically with build command `echo done` and output directory `public`.

Manual deploy if ever needed:

```bash
npx wrangler pages deploy public --project-name gamebangla
npx wrangler d1 migrations apply gamebangla-db --remote
```

## Add a new game

1. Add a row to the `games` table and to `RAW_GAMES` in `public/core.js` with the same slug.
2. Register the game with `register('slug', (E) => { ... })` in the matching era file. The env `E` gives canvas helpers, keypad and keyboard input, beeps, a game loop and `E.end(score, message)`.
3. Push to `main` - the catalog, tabs and leaderboard filter pick it up from the API.
