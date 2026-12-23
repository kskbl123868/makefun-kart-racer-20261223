[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/kskbl123868/makefun-kart-racer-20261223/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/kskbl123868/makefun-kart-racer-20261223/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

# Peach Pit Rally

An entry for the make.fun bounty [Make the best kart racer game](https://make.fun/bounty/best-kart-racer-game-20261222-1600).

Race as Fizz, the red fox, against seven orchard regulars. Take three laps around Sunbeam Orchard and cross the chequered stripe first. Follow the arrows through the pond bends, hit orange boost pads, or try the dirt lane across the north loop. Enter the shortcut straight and start turning early. Loose soil takes longer to grip.

## Play offline

Open `game/index.html` in a desktop browser. Click **Start Race** or press Enter. No server, downloads or installation required. Sound starts after your first input.

| Action | Controls |
| --- | --- |
| Accelerate | W or ↑ |
| Brake, then reverse | S or ↓ |
| Steer | A / D or ← / → |
| Drift | Hold Shift while steering at speed. Release when the charge bar turns blue. Hold for gold to get a longer boost. |
| Use a pickup | Space, Enter or click the item slot |
| Pause or resume | P, Escape or the pause and resume buttons |
| Restart | R or the restart button on pause and results screens |
| Toggle sound | M or the sound button on pause |

Drive through a blue question box with an empty slot. A **Rocket** gives a burst of speed. **Jam slick** leaves a spinning hazard behind you. **Bubble** protects against one hit. **Acorn** hunts down the next racer ahead. Drivers at the back have better odds of finding rockets and acorns.

For fixed race views, append `?scene=grid`, `?scene=race`, `?scene=items` or `?scene=finish` to the game URL. Drive to continue or press R for a fresh race.

## Hand in

Run `node main.ts` from the repository root with a Node version that runs TypeScript directly. It copies `game/` and `screenshots/` into `/output` and generates `dossier.json` with the supplied vendor utility. Use `MAKEFUN_OUTPUT_DIR=out node main.ts` for a local build.
