# Lantern Night Market · 灯笼夜市

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/leoyu-lili1/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/leoyu-lili1/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Lantern Night Market** is an original point-and-click puzzle game: a boy
named 小满 carries a lantern through a night market where three lanterns have
gone dark. Find three fire sparks, light the lanterns, and solve the stone
bridge riddle to bring the light back.

## How it plays

- **Three hotspots:** the lantern stall (灯笼摊), the sugar-painting stall
  (糖画摊) and the stone bridge (石桥). Click them to look around; each one
  hides a fire spark.
- **Two inventory objects:** an oil-paper umbrella (油纸伞) and a sugar
  painting (糖画). Select one in the inventory strip (or press 1 / 2), then
  click a hotspot to use it — the umbrella shields a spark from the wind on
  the bridge, the painting is given to the child 阿棠, who hands you a spark.
- **Three lanterns:** with all three sparks, click the dark street lanterns
  to light them. The order you light them in matters.
- **The bridge riddle:** once the lanterns burn, light the three lanterns on
  the stone bridge in the same order you lit the street lanterns. Get it
  right and the night market shines again.

The stall keeper talks to you throughout — he opens with “灯笼灭了三盏，
帮我找找火种。” — and remembers what you have already done. Every click
answers back: a chime, a lit lantern, or a hint about what to try next.

## Controls

| Input | Does |
|---|---|
| Click a hotspot / lantern / button | Look, take, light, solve |
| Click an inventory object (or press 1 / 2) | Select it, then click where to use it |
| SPACE or ENTER | Start from the title screen |
| R | Play again from the win screen |

## Play it

Serve `game/` with any static server and open `index.html`, for example:

```
node serve.ts
# open http://localhost:8080
```

No network, no build step, no install: the game is plain files under
`game/`, all art drawn in code on canvas, all sound synthesized in the
browser.
