# Night Turn: notes for Claude Code

A browser horror game in plain JavaScript modules and Three.js. No build step and no framework: edit a file, reload the page. The owner isn't a coder, so keep updates short and in plain English, and say honestly when something isn't good enough yet.

It's planned as four nights in a row, because the owner works four on the bounce. **One: Handover** and **Two: Visitors** are built. **Three: Disruption** and **Four: Last of Four** aren't. How a night ends is saved (`night1`, `night2` in the browser's storage, written by `remember()` in `main.js`), and the next night reads it as `s.before`.

## Rules that must not be broken

- **Every line has to make sense by itself.** The owner is a real railway controller and notices. Say "a door fault", not "a door". People can be blunt, nervous or formal, but never leave a sentence hanging. Run `node tools/lines.mjs n2a` to read a chapter as a script before you call it done.
- `content/secrets.js` holds things the owner **hasn't been told about**, so they can find them by playing. Don't describe them unless he asks. The same goes for The Relief's name, where the jump scares are, and which note is forged.

- **Never use Hunyuan3D.** Its licence excludes the UK. Check the licence of anything new, and add it to `game/licences.txt`.
- **Never spend Hugging Face (or any other) credit** without showing the cost and getting a clear yes. Free sources first.
- No real companies, stations, accidents or people. Nobody is hit by a train. No suicide, no self-harm, no gore.
- No voice acting. All dialogue is in speech bubbles with portraits. Once a bubble has gone it can't be read again: that's the point of the notebook.
- Never tell the player which choice was right. Confidence is never shown as a number.
- The Relief can be delayed, never killed. It only ever says things that were said or written earlier that night, and it can't repeat a message back. Don't write it new lines.
- **The fairness rules.** Everything false gives itself away, every time. Never break these in either direction:
  - Once the lights go, a real person's bubble is always a bit dirty. A perfectly clean one isn't a real person (`wrong: true`, class `clean`).
  - Things that aren't there have no shadow and no reflection (`noShadow`), and their portraits never blink.
  - An answer that isn't yours has no number beside it (`notyours`).
  - The entry you didn't write has a time before you signed on, 21:52.
  - People who've gone can still be seen in the wet floor, and nowhere else.
  - Night Two: a real visitor is wet, has a shadow, blinks, and says new things. Anything else is dry, has no shadow, never blinks, and only says lines somebody has already said tonight. Joan rings twice.
  - When two people disagree, the one who's wrong gets the number of stairs wrong. There are fourteen.
- At most four jump scares, all behind `opts.scares`. All flashing behind the "Flashing" setting.
- Night One stays under 60 minutes. The others aim for 40 to 45.
- The look is inspired by modern tactics games, Silent Hill and Crow Country. Take inspiration only: don't copy their characters, music, logos, menus or art.

## How it fits together

`game/js/core/` is the rules, with no graphics in it. `game/js/view/` is what you see and hear. They only talk through an `io` object, so a robot player can stand in for the screen.

| File | What it does |
| --- | --- |
| `core/game.js` | The night: clock (minutes since 22:00, `at('02:36')`), turn order, timers, confidence, fear, trust, fading, forgetting (`decay`, `drift`), saving |
| `core/abilities.js` | What each person can do on their turn |
| `core/map.js` | The room grid, walking, doors, the ladder and the roof |
| `core/notes.js` | Decides whether a note counts as having written a fact down |
| `content/ch1.js` to `ch6.js` | The six chapters. Each exports one async function that takes the game |
| `content/mind.js` | The four mind games: nobody agrees, the night repeats, it learns you, and the answer that isn't yours |
| `content/facts.js` | The 36 facts: what's true, what they turn into, and the words that count as noting them |
| `content/trust.js` | What people think of you, what they do when they stop listening, and the operations director |
| `content/n2a.js` to `n2d.js` | Night Two's four chapters, and its five endings |
| `content/gate.js` | Night Two's rules: the gate, escorts, the signing-in book, the head count, and guests who shouldn't be there |
| `content/facts2.js` | Night Two's facts, numbered from 201 |
| `content/day.js` | The short day at home between nights |
| `content/endings.js` | Night One's nine endings |
| `content/people.js` | Everyone in it |
| `view/scene.js` | Both maps, people, camera, light and lens effects |
| `view/look.js` | Loads the art. Materials and shaders |
| `view/extras.js` | Torch shadows, the beam, and the mirror in the wet floor. Off on the lower picture setting |
| `view/world.js` | The street, houses, railway and passing trains around the building |
| `view/traffic.js` | Everyday trains on The Line |
| `view/gate.js`, `view/day.js` | The gate and its camera, the signing-in book, and the bedroom |
| `view/ui.js` | Bubbles, notebook, choices, turn panel, settings |
| `view/controls.js` | The drawn keyboard, mouse and controller |
| `view/audio.js` | Every sound, made in code |

Useful to know:

- `s.power` is `main`, `emergency`, `off` or `half` (mains on, but rooms can be switched off through `s.emOut`).
- `s.chapter` is how far along the night is (it sets the mood and what people can do). `s.night` is which night, and `s.part` is the chapter number the player sees. Night Two runs `s.chapter` 2 to 5.
- `g.phase({ quiet: true })` skips empty time: the clock goes straight to the next thing that happens.
- `s.dawn` runs from 0 to 1 and blends in the sunrise lighting.
- `s.flags` holds what the player has decided. Read a fact with `g.F(id)`, never `FACTS[id]`, because three of them depend on earlier choices.
- `g.decide()` is a choice, `g.say()` a bubble, `g.phase()` a stretch of turns, `g.when()` and `g.after()` are timers.

## Running and testing

```
npm install
npm start                                     # play at http://localhost:8080
npm run bots                                  # hundreds of nights by three kinds of player: timings, survival, endings
npm run endings                               # proves Night One's endings can be reached by playing
node tools/odds.mjs 100 careful normal        # how nights end, in detail. Also: none, guess; easy, hard
node tools/night2.mjs odds 60 careful         # the same for Night Two. Or: node tools/night2.mjs read careful 1
node tools/lines.mjs ch1                      # every spoken line, as a script to read
node tools/n2shots.mjs 1280 720               # photographs the gate, the yard, the double and the book
node tools/mind.mjs                           # plays each mind game in the real page and photographs it
node tools/tour.mjs 1280 720                  # photographs the roof, sunrise, torch and endings
node tools/playweb.mjs careful new 1280 720 a # plays the real page in Chrome. Also: none, guess. "two" instead of "new" plays Night Two
node tools/ctl.mjs 1920 1080                  # photographs the controls pages
```

`playweb.mjs` and the photo tools need Chrome. Set `CHROME` to its path if it isn't at `/usr/bin/google-chrome`. Pictures go in `shots/`.

After changing anything in `core/` or `content/`, run the bots and the endings test. On Normal, a careful player should get out about 8 nights in 10, in under 60 minutes, usually at some cost. A player with no notes can finish, but it should be brutal.

## The art

`art/` builds everything in Blender from Python (`pip install bpy numpy pillow`). The people start from MakeHuman's base model, which is CC0. Put its data folder at `art/makehuman/data` (from https://github.com/makehumancommunity/makehuman), or set `MH_DATA`.

- `room.py` and `line.py` build the two maps. `bake.py` and `bake_line.py` light them: mains, emergency, dark and dawn.
- `world.py` and `bake_world.py` do the same for everything outside, using The Line's houses, lamps and track.
- `lightmaps.py` and `pack.py` write the results into `game/art/`.
- `people.py` draws portraits and walking figures (`python3 people.py portrait graham calm`, `python3 people.py sprites graham`), then `finish.py faces graham` or `finish.py sprites graham` paints them.
- Light always has to match geometry. If you change a room, bake it again and pack both together.

A full room bake takes 30 to 40 minutes on two processor cores, and much less on a graphics card.

## Worth doing next

1. Build Night Three, then Night Four. The plan is in the owner's plan document; ask him for it.
2. Check the speed on a real graphics card, on each picture setting. The target is 60 frames a second at 1080p on an RTX 3060 Ti. It was built on a machine with no graphics card, so this has never been measured.
3. Watch somebody play who hasn't read any of this, and time them.
4. Make it installable from this repo. It would need a web app manifest and a service worker.
5. Better faces. They're decent, but they share one base head.
