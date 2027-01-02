# Night Turn: notes for Claude Code

A browser horror game in plain JavaScript modules and Three.js. No build step and no framework: edit a file, reload the page. The owner isn't a coder, so keep updates short and in plain English, and say honestly when something isn't good enough yet.

It's planned as four nights in a row, because the owner works four on the bounce. **One: Handover**, **Two: Visitors**, **Three: Disruption** and **Four: Last of Four** are all built. There's a fifth, **Forced Overtime**, and it isn't on the menu until somebody's found it (see `n5.js`). How a night ends is saved (`night1` to `night4` in the browser's storage, written by `remember()` in `main.js`), and the next night reads it as `s.before`.

## Rules that must not be broken

- **Every line has to make sense by itself.** The owner is a real railway controller and notices. Say "a door fault", not "a door". People can be blunt, nervous or formal, but never leave a sentence hanging. Run `node tools/lines.mjs n4a` to read a chapter as a script before you call it done.
- **People have to sound like people.** The owner asked for this twice. Write conversations, not statements: they react first ("Oh, not that one."), tease each other, go off the point, answer the question they were asked, and trail off. Short is fine and so are fragments, as long as anybody could tell what's being talked about. Don't tidy a line into a stiff full sentence, don't write "I think that it's", and don't have somebody ask a question just to answer it. Graham's dry and a bit deadpan, Priya's quick and sarcastic and kind underneath, Callum's sorry and says "only", Wendy's formal and funny without meaning to be (and never shortens a word), Ellen jokes when it's bad, Dez chats, Gordon counts his points, Maureen mothers you. Somebody always answers a choice.
- A short reaction with nothing to write down can go by itself: `{ auto: 'quip' }`. Check `g.here(id)` before somebody chips in, once people can be gone.
- **What you pick gets said out loud** (`voice()` in `core/game.js`), so write answers as something you'd say. If it's a thing you do instead, its first words need to be in `DOING`.
- `content/secrets.js` holds things the owner **hasn't been told about**, so they can find them by playing. Don't describe them unless he asks. The same goes for The Relief's name, where the jump scares are, and which note is forged. **And for nearly everything in `content/n5.js`**: he knows that there's a secret boss at the end of a Night Five called Forced Overtime, that you face it alone, and that the clues are over more than one night. He doesn't know how it's found, what it is, or what happens. Keep it out of messages, commits and the board.

- **Never use Hunyuan3D.** Its licence excludes the UK. Check the licence of anything new, and add it to `game/licences.txt`.
- **Never spend Hugging Face (or any other) credit** without showing the cost and getting a clear yes. Free sources first.
- No real companies, stations, accidents or people. Nobody is hit by a train. No suicide, no self-harm, no gore.
- No voice acting. All dialogue is in speech bubbles with portraits. Once a bubble has gone it can't be read again: that's the point of the notebook.
- **The endings in `content/doubt.js` must never say which version was true.** Each one leaves something that fits your side and something that doesn't. What happens the next night quietly fits yours, and nobody points it out.
- Never tell the player which choice was right. Confidence is never shown as a number.
- The Relief can be delayed, never killed. It only ever says things that were said or written earlier that night, and it can't repeat a message back. Don't write it new lines.
- **The fairness rules.** Everything false gives itself away, every time. Never break these in either direction:
  - Once the lights go, a real person's bubble is always a bit dirty. A perfectly clean one isn't a real person (`wrong: true`, class `clean`).
  - Things that aren't there have no shadow and no reflection (`noShadow`), and their portraits never blink.
  - An answer that isn't yours has no number beside it (`notyours`).
  - The entry you didn't write has a time before you signed on, 21:52.
  - People who've gone can still be seen in the wet floor, and nowhere else.
  - Night Two: a real visitor is wet, has a shadow, blinks, and says new things. Anything else is dry, has no shadow, never blinks, and only says lines somebody has already said tonight. Joan rings twice.
  - Night Three: there are six stations. Anything at a seventh isn't real, and nor is a report that's word for word from an earlier night. The game never tells you whether to use the fifth line.
  - Night Four: a call from another night is word for word what was said then. Tonight's calls always have something different in them. One visitor breaks the gate rule on purpose, and that's the point of the night: see `n4b.js`, and don't tell the owner.
  - When two people disagree, the one who's wrong gets the number of stairs wrong. There are fourteen.
- At most four jump scares, all behind `opts.scares`. All flashing behind the "Flashing" setting.
- **The early turn has no horror in it at all.** The owner asked for that. It stays on the main menu, and can be played as often as anybody likes. No false people, no clean bubbles, nothing strange. It's never saved as a night, and what you did with it is in `s.early`. Maureen is cross with you on Night One if you skipped it.
- **Being tired is never a number**, and it's never a trap. The mug shows it, coffee is always possible, a misread word in an email won't keep still, and it can always be read again. Nothing bites in the early turn, after it gets light, or in the last half hour. Blur and lag can be turned off in Settings, and the rest of it still works.
- **What you see when you're tired is in your head** (`content/tired.js`). Most of it does nothing, and some of it takes a bit more out of you. "Leave it alone" never costs anything. It's never frightening, nobody else mentions it, and it never uses shadows, blinking or wet coats, because those mean something on other nights.
- **Oddities never matter** (`content/odd.js`): no choices, nothing to write down, no effect on trust, fear or the clock. They're the one thing that isn't real and can say new lines, because nobody is ever asked to tell them apart from anybody.
- **Tannoy's Callum's cat** (`content/cat.js`). She visits on Night Two, and she's real: a shadow, a reflection, and she walks everywhere. **If there's anything in the same room as her that isn't real, she puts her back up at it, every time, and never at anybody real.** Nobody ever explains that, and the owner's only been told that she does one more thing. On the other nights there's sometimes a cat for a few seconds when something's gone wrong (`strayCat()`): no shadow, no reflection, no choices, no effect on anything, and never more than four in a night. She isn't dead, and it says so at the end of Night Four. She only ever says "Miaow", and it's never saved as something that was said, because The Relief would use it.
- Night One stays under 60 minutes. The others aim for 30 to 45.
- The look is inspired by modern tactics games, Silent Hill and Crow Country. Take inspiration only: don't copy their characters, music, logos, menus or art.

## How it fits together

`game/js/core/` is the rules, with no graphics in it. `game/js/view/` is what you see and hear. They only talk through an `io` object, so a robot player can stand in for the screen.

| File | What it does |
| --- | --- |
| `core/game.js` | The night: clock (minutes since 22:00, `at('02:36')`), turn order, timers, confidence, fear, trust, fading, forgetting (`decay`, `drift`), saving |
| `core/abilities.js` | What each person can do in a go |
| `core/map.js` | The room grid, walking, doors, the ladder and the roof |
| `core/notes.js` | Decides whether a note counts as having written a fact down. It understands "half past four", "half four" and "twenty past five" as well as 04:30 |
| `core/record.js` | What one night remembers for the next, and which lines you really heard (so Night Four never asks about one you didn't) |
| `content/ch1.js` to `ch6.js` | The six chapters. Each exports one async function that takes the game |
| `content/mind.js` | The four mind games: nobody agrees, the night repeats, it learns you, and the answer that isn't yours |
| `content/facts.js` | The 36 facts: what's true, what they turn into, and the words that count as noting them |
| `content/trust.js` | What people think of you, what they do when they stop listening, and the operations director |
| `content/n2a.js` to `n2d.js` | Night Two's four chapters, and its five endings |
| `content/gate.js` | Night Two's rules: the gate, escorts, the signing-in book, the head count, and guests who shouldn't be there |
| `content/facts2.js` | Night Two's facts, numbered from 201 |
| `content/n3a.js`, `n3b.js` | Night Three's four chapters, and its six endings |
| `content/board.js` | Night Three's rules: the board, who picks what up, letting go, and the fifth line |
| `content/n4a.js`, `n4b.js` | Night Four's four chapters, and its six endings. `whenWas()` is the "which night was that?" question |
| `content/n5.js` | Night Five: Forced Overtime. Three chapters (19 to 21), the secret boss, and its two endings. The comment at the top says how it's found. It's saved as `fifth`, never as a night, and the next night never reads it |
| `content/facts3.js` | Facts for Night Three (301 on), Night Four (401 on) and Night Five (601 on) |
| `content/early.js` | Your last early turn: how people learn to play. Also Maureen's mood on Night One |
| `content/awake.js` | Staying awake: the mug, coffee, food, not being able to decide, and dropping off |
| `content/tired.js` | The daft things you see and think when you're tired: twenty of them, and never more than six in a night |
| `content/mail.js` | Emails, and what you think they say when you're tired |
| `content/odd.js` | The train that isn't booked, and the passengers who aren't anything |
| `content/cat.js` | The cat: her visit, what she gets up to, stroking her, and the one that isn't there |
| `content/day.js` | The short days at home between nights |
| `content/how.js` | "What now?" (H): what's left to do and who could do it. It can say who and how, never which answer's right or what to write down |
| `content/teamwork.js` | Jobs that go together (`PAIRS`), and the line that says what came of a job (`outcome()`) |
| `content/chat.js` | The quiet goes: chats, getting ahead, and going to the toilet |
| `content/shots.js` | The pictures inside the tunnel on Night Three |
| `content/endings.js` | Night One's ten endings |
| `content/boss.js` to `boss4.js` | The showdown at the end of each night. `boss.js` has the rules they share and Night One's |
| `content/score.js` | What a night was worth out of 1,000. It only ever goes in the play log |
| `content/doubt.js` | The three long endings that might not have happened: Word for Word (Night One: you let a changed line in your notebook stand), Nobody Rang (Night Three: you sent people to two or more jobs that weren't real, and didn't spot many), and Days Off (Night Four: three or more mix-ups about which night it was, and you still said no to a fifth) |
| `content/changes.js` | The change log in Settings: every version, its date and what changed |
| `content/people.js` | Everyone in it |
| `view/scene.js` | Both maps, people, camera, light and lens effects |
| `view/look.js` | Loads the art. Materials and shaders |
| `view/extras.js` | Torch shadows, the beam, and the mirror in the wet floor. Off on the lower picture setting |
| `view/world.js` | The street, houses, railway and passing trains around the building |
| `view/traffic.js` | Everyday trains on The Line |
| `view/gate.js`, `view/day.js` | The gate and its camera, the signing-in book, and the bedroom |
| `view/coach.js` | The yellow box that teaches the early turn, and leaving it part way |
| `view/awake.js` | The mug, the focus that drifts, slow hands, eyelids, and the email window |
| `view/nights.js` | The unbooked train, the board, the storm, the platform that isn't on the map, and the three old notebooks |
| `view/cat.js` | Walking her about, getting her on and off the desks, and the other one fading in and out |
| `view/inset.js` | The Line as a small picture in the corner, while you stay in the room |
| `view/pass.js` | Time going by: the clock running on between chapters, and people getting up to stretch their legs |
| `content/quiet.js` | The one-line captions that go past in the quiet bits |
| `view/ui.js` | Bubbles, notebook, choices |
| `view/crew.js` | The panel for your team's go, what's coming along the top, and what's on the screen when |
| `view/showdown.js` | The showdown's name card, the strip along the top, and what it's about to do |
| `view/log.js` | The play log: what happened and how long it took, for playtesting, and sending it |
| `view/digest.js` | Turns a play log into one row for the board, and cleans up anything that arrives |
| `view/places.js` | Places that aren't the building: the tunnel |
| `view/now.js` | The "What now?" page, and "Where you were" when somebody carries on a saved night |
| `view/building.js` | The noises the building makes. Never footsteps or voices, never a caption, and only ordinary ones in the early turn |
| `view/pace.js` | The "Automatic" picture setting: finds the best picture that stays smooth, and remembers it |
| `view/settings.js` | Settings and controls: the pages, every option and what it does, and getting about it with arrows or a controller |
| `view/controls.js` | The drawn keyboard, mouse and controller, and the list of what each key does |
| `view/audio.js` | Every sound, made in code, and the piano: three short tunes for the menu, the dawn and the sad bits, written for this game |

Useful to know:

- `s.power` is `main`, `emergency`, `off` or `half` (mains on, but rooms can be switched off through `s.emOut`).
- `s.chapter` is how far along the night is (it sets the mood and what people can do). `s.night` is which night, and `s.part` is the chapter number the player sees. Night Two is parts 7 to 10, Night Three 11 to 14, Night Four 15 to 18, and each of them runs `s.chapter` 2 to 5. Night Five is parts 19 to 21, and there's nobody in it but you.
- **Your team goes, and then the night goes.** The owner said it felt chaotic, and this is the answer to it, so don't undo it. Everybody takes their go together on one panel (`teamTurn()` in `core/game.js`, `crew()` in `view/crew.js`), in any order, and nothing at all happens until "Carry on". Never give somebody a go by themselves. Night Three's the same, except that a go comes round whenever anybody's free.
- After "Carry on", in this order: one person who couldn't take an order says so (`nightGoes()`), The Relief gets **one** move, and **one** thing from the story happens. Anything else waits for the next go (`heldBack()`, `g.beats`). If you add something that matters without any words in it, count it yourself: `g.beats = (g.beats || 0) + 1`.
- `g.when(t, '', fn, { spare: true })` is something that gets dropped if the night's busy. `g.some(1, [[t, fn], [t, fn]])` picks one of them tonight and leaves the other for another night. Use one of those before you add yet another thing that always happens.
- **Quiet goes have a reason now** (`content/chat.js`). When nothing's wrong, you can have a chat (`natter`), and each of the others can get ahead, which is one extra go kept back for later (`u.set`, and the `ahead` command). On Night Three it halves the next job they pick up instead. `rest(g)` gives the team one go in a stretch that's mostly talking: Nights Three and Four use it. A chat always has an underlined true thing in it.
- **People go to the toilet.** `nip(g, id, mins)` walks somebody out and back with the clock running, and after two coffees you can go yourself. Somebody asked why nobody ever did.
- **Saving somebody takes their whole name and anything they've really said** (`g.knows(id, text)`, `toldBy()`), tonight or any other night. The page you write on shows what's left of their name on the rota (`smudged()`), and says which half was wrong. Everybody's full name gets said near the start of every night: keep it that way. Writing somebody back gives them back whatever they'd forgotten how to do.
- A pencil on a bubble means there's an underlined word in it (`#pencil`, and "Show what's worth writing down" in Settings). Before that, you only found out by opening the notebook.
- Somebody who can't take an order has a reason in `g.state(u)`. If you add a new reason, give it a word and a sentence in `CANT` in `view/crew.js`.
- `g.acted(id)` is whether they've had their go. `u.again = true` gives them another one straight away.
- **The showdowns are turn by turn.** They're meant to be won about three times in four by somebody who keeps notes, and about half the time without (the last one depends on the notes most). In the last one it always tries something else as well as asking, so each of them has to choose between stopping that and helping you. It says what it's going to do, your team goes, and then it does it (`showdown()` in `content/boss.js`). Nobody can kill one, losing one never ends the night, and the next night remembers how it went. Everything else stops while one's on. Each of your team gets jobs that only exist in there (`acts`), and it always shows what's coming, because nobody can plan for something they can't see.
- **Night Five goes in the play log without a word of what's in it** (`quiet5()` in `view/log.js`): how long, how it ended and the score, because the owner reads the board and might not have found it yet. What somebody writes about it is folded away on the board.
- **The score's never shown to the player**, and nor is anything that works it out. It would tell them which choice was right. It's in the play log file and on the playtest board, and nowhere else.
- **The play log goes to the owner's private board by itself, unless the player says no.** He asked for that: on for everybody, with a clear way to say no, and they're told on the sign-on page before anything's sent. `INBOX` at the top of `view/log.js` is where it goes, and while it's blank nothing's sent and nobody's asked. It never sends the notebook, and saying no later deletes what was sent. It only ever sends from the real site, never from a test. They can still save a file from Settings, "Play log". He said no to a Google form.
- `tools/inbox/worker.js` is the receiver: a Cloudflare Worker with a small database, on the free plan. It takes things in from anybody playing, and only gives them back to somebody with the owner's secret code: `LOOK` in there is the code's fingerprint, never the code. Don't ever put the code itself in the repo. It's at https://night-turn.declanfinch777.workers.dev and its database is `night-turn-logs` (6635a499-bbbd-4594-b212-05404e4c8182). Cloudflare's connected to this repo and puts it up again by itself after every push to `main`, going by `wrangler.jsonc` in the main folder. That file has nothing to do with the game, and don't add the database's id or change the name `night-turn` in it.
- `tools/board/` is the owner's private page (Claude artifact 654d4d6a-71b4-4cee-b4da-8674eb7543cc, with five files from `game/fonts/` beside it) for reading them: scores, playtime, and what went wrong. It lives in his Claude account, not on the public site. It fills itself in every three minutes through his own Cloudflare connector (`live.js`): the tool it uses cuts long answers short, and puts its errors in an ordinary answer, so everything's asked for in small pieces. Saved files can still be added by hand. Publish `index.html`, `live.js`, `example.js` and `digest.js` after changing any of them. `game/js/view/digest.js` is what turns a log into a row (the game, the receiver and the board all use it, so publish it beside the board as `digest.js`). If you change what the log writes, run `node tools/board/check.mjs` on a saved log, and keep old logs working.
- The same board is on an ordinary web page as well: https://night-turn.declanfinch777.workers.dev/board goes to `tools/board/` on the public site, and it only fills in with the owner's private link (the code comes after a `#`). The owner asked for that. `tools/board/digest.js` just points at the game's own copy, so on the Claude artifact publish `game/js/view/digest.js` instead of it. If the link gets out, make a new code and change `LOOK`.
- `s.lock` shuts the phone, notebook or camera for a while, and it's a time. Night One starts before 22:00, which is less than nothing on this clock, so "not locked" has to be checked for, not assumed.
- When The Relief's at your desk (`body.atdesk`), the answers go on the left and its words go along the top, so it can be seen. Keep everything else off that screen.
- Rain's never drawn over the floor (`keepDry()` in `view/scene.js`), because the roof's only missing so that you can see in.
- The Relief still can't cross a lit floor that somebody's watching. Held up twice at the same door, it goes through the moment it gets the light out.
- The camera starts closer than it used to (home is 19.6, a near shot is 14.5), so that people can be made out.
- **Jobs that go together** (`content/teamwork.js`): two people doing their halves within twelve minutes get something extra. The panel says so beside the action, and in its description. On Night Three it's Lend a hand instead (`lend` in `board.js`).
- A job on the list needs an entry in `HOW` in `content/how.js`: who could do it, and the actions that get a mark beside them on the panel.
- **Sound has two desks** in `view/audio.js`: `bg` is rain and hum, and `out` is everything that happens. Any caption that's `'dark'` makes the rain drop away for a moment (`over()`). After changing a sound, run `node tools/hear.mjs`: footsteps should sit near -30, a phone near -20, the scare near -10, and the calm rain near -40.
- Night Two has two late callers, Joel and Bea, and only one of them comes each time (`f.late` in `n2b.js`), because both made it too long.
- **The camera stays still.** `sc.focus(pos)` only moves if it has to, and only as far as it has to. `sc.focus(pos, zoom)` is a shot the story wants: there are two distances, near and far, and it goes back to where it lives on the next go. Don't add a zoom to anything that happens more than once a chapter.
- **The screen empties when people talk** (`data-mode` on the body: story, ask, crew). Jobs, faces and what's coming only show when it's your go, or for a few seconds when they change. Yellow notes come one at a time.
- `g.phase({ quiet: true })` skips empty time: the clock goes straight to the next thing that happens.
- **Every push that changes the game gets an entry at the top of `content/changes.js`**, with its date. The owner asked for that. Testers read it too, so keep it free of spoilers: it can't even say that there's a fifth night. Put the same number in `package.json`.
- Every page that isn't the night itself needs a way back. Lists on the menu go through `menuList()` in `main.js`, which adds one.
- Leaving part way through (Settings, "Leave the night") works by giving each sitting its own `ui.session()`. Once you've left, everything it was waiting for stops for good. Never hand a `Game` the bare `ui`.
- `g.phase({ roam: true })` only skips empty time if you carry on without doing anything. It's for searching a room.
- There's something to eat in your desk, two things a night (`drawer()` and `FOOD` in `content/awake.js`). "Open your drawer" is always on the list from the last trains on.
- Somebody who's gone can't talk: `g.say` drops the line, and the sweep complains about it. Give the line to whoever's left (`by()` in `n3b.js`).
- The notebook has thirty lines (`PAGE`, `g.left()`). Striking one out yourself gives the line back. One that gets rubbed out doesn't. Somebody warns you at fifteen left (`halfway()`).
- **`g.because(what, factId, then)` is for "Where it turned" on the last page.** Use it when something goes wrong because of something earlier. It says what you were told and didn't keep, and never what you should have picked. The three long endings don't show it.
- **Some scenes have somewhere to be** (`view/places.js`, with the shots in `content/shots.js`): `see(g, 'shot', { hold })` in `n3b.js` shows the tunnel. The signing-in book on Night Two is `io.ledger()`.
- Bubbles go where they aren't on top of anybody (`clearSpot()` in `view/ui.js`, `folk()` in `view/scene.js`).
- Night Four doesn't read your old notebook out to you, apart from the first time. There's a button, and you look.
- Use `g.vary('name', [...])` for anything that can be said more than once in a night, not `g.pick`. It remembers what was said on the nights before as well (`used` in the record), so give it plenty: a pool of three wears out in a week. Counted over a whole week, there should be about ten lines said twice, and no more.
- `s.dawn` runs from 0 to 1 and blends in the sunrise lighting.
- `s.flags` holds what the player has decided. Read a fact with `g.F(id)`, never `FACTS[id]`, because three of them depend on earlier choices.
- **Nobody real ever jumps.** Set somebody's position with `g.place()` and, if you can see them, the picture walks them there by itself (`stroll()` in `view/scene.js`). It only cuts when the screen's covered (a title card, the bedroom, The Line, the yard), for somebody who isn't real, or if you pass `cut` as the last argument. The two Priyas use that, because seeing which way she went would give it away.
- Whoever makes the coffee carries it back on a tray and hands one to everybody at their desk (`round()` in `content/awake.js`).
- The screen object is built from thirteen files that share one set of names. Run `node tools/names.mjs` after adding anything to `view/`: two things with the same name break each other without saying so, and it's happened twice.
- **The game doesn't pull you out of the room to show you The Line.** `io.map('line', g, station)` puts it in the corner. `{ full: true }` still fills the screen, and it's only for the last scene of a night. Tab always shows the whole thing.
- **Time runs on, it doesn't cut.** Only the first card of a night (the one with a `sub`) has a page to itself. After that, `io.card()` runs the clock on over the room while people walk back to their desks. A jump of 8 minutes or more on a calm night has somebody get up and wander about (`potter()`). That's only the picture: as far as the rules go, they never left.
- `g.chat(['priya', 'callum'], [['priya', 'What she says.'], ['callum', 'His answer.', '~']])` is a bit of conversation. None of it happens unless everybody in the first list is still about, and `'~'` is a short reaction that goes by itself. It returns whether it happened.
- `g.one({ priya: '...', callum: '...' }, '~')` is one line from whoever's about: the first one listed who's still here says it. Use it to answer a choice when you can't be sure who's left.
- Night One has the toast (`f.toast`): Priya puts it on just before the lights go, and somebody remembers it at 05:26.
- `g.phase({ last: true })` is for the goes you're promised to save somebody once the time's run out. Only you get one, and the clock hardly moves. Without it the night used to run on past the start of the next chapter.
- Somebody too scared to move says so three times a chapter, and after that they mostly don't (`u.stuck`). Searching the same place twice with nothing new to find gives you a different line (`g.looking`).
- Priya doesn't ask herself a question and then answer it. It was in nearly everything she said, and it got tiring.
- Night Four has threads that pay off later: the card (`f.card`), Graham's advice (`f.advice`) and the cake (`f.cakeTest`). Keep both ends if you change one.
- Real people come and go by the stairs: `g.comeIn(id, spot)` brings a visitor up and walks them in, and `io.leave()` walks them out. Never just put a real person in a room. The ones who aren't real are just there, and that's one way you can tell.
- Two lines in the notebook count as one fact between them if they were written together (`linesFor()` in `core/game.js`). Ask `g.noted(id)` or `g.linesFor(id)`, and don't search the notebook yourself.
- With the notebook open and nothing typed in it, Space still moves the conversation on.
- Some lines are looked up by their wording (`s.said.find(...)`), and Night Four repeats earlier ones word for word. Search for a line before you change it, change every copy, and run the sweep.
- Ring somebody twice with nothing new to say, and they tell you so (`STILL` in `core/game.js`) instead of saying the same thing again.
- "Conversations" in Settings (`set.flow`) makes bubbles carry on by themselves. Anything with an underlined word in it always waits.
- The mug empties at `DRAIN` in `content/awake.js`: about two coffees on Night One, and about four on the others. Only the first coffee of a night goes round everybody.
- **One thing at a time.** Anything set with `g.when()` hangs back until whatever came before has been over for a few minutes (`heldBack()` and `GAP` in `core/game.js`). Give it `{ sharp: true }` if somebody says what time it is, or `{ wait: () => ..., by: at('00:20') }` to hold it until something's been dealt with. Night Three's jobs aren't held back, because too much at once is what that night's about.
- The cat moves with `catTo(g, 'crew', 8)`, which is where and for how many minutes. The places are in `AT`. Don't move her while `catSees(g)` is true, because she doesn't walk away from those.
- **The odd stuff waits for a quiet moment** (`g.lull`, and `g.aside()` when the clock's about to skip some empty time). It should never land in the middle of a conversation.
- **`g.goal('...')` is the line under the clock** saying what you're trying to do. Every stretch of every night sets one. It can't give away anything you're supposed to have written down, or which choice is right. `s.todo` is for the steps under it.
- `g.phase({ quiet })` can be a function, so a stretch can stop giving you empty turns once its job's done.
- `g.decide()` is a choice, `g.say()` a bubble, `g.phase()` a stretch of goes, `g.when()` and `g.after()` are timers.

## Running and testing

```
npm install
npm start                                     # play at http://localhost:8080
npm run bots                                  # hundreds of nights by three kinds of player: timings, survival, endings
npm run endings                               # proves Night One's endings can be reached by playing
node tools/sweep.mjs 60                       # plays 60 whole weeks trying every answer and action, and complains about anything wrong: people talking who aren't there, blank bubbles, lines The Relief never heard, clocks going backwards. Add "times", "repeats", "never" or "twice" for lists to read
GONE=1 node tools/sweep.mjs 40                # the same, but somebody walks out late on every night
node tools/tiredshots.mjs 1280 720            # photographs what you see when you're tired, and the drawer. Add names (small,big,train) for just those
node tools/odds.mjs 100 careful normal        # how nights end, in detail. Also: none, guess; easy, hard
node tools/night.mjs 3 odds 60 careful        # the same for Nights Two, Three or Four. Or, to read one through: node tools/night.mjs 4 read careful 1
NOCUP=1 node tools/night.mjs 4 odds 60 careful # the same, for somebody who never has a coffee
node tools/notecheck.mjs                      # clicking the underlined words must always count as a note
node tools/lines.mjs ch1                      # every spoken line, as a script to read
node tools/n2shots.mjs 1280 720               # photographs the gate, the yard, the double and the book
node tools/n3shots.mjs 1280 720               # photographs the board, the old notebooks, and Night Four's last scenes
node tools/earlyweb.mjs 1280 720              # plays the early turn in the real page by doing what the yellow box says
node tools/lesson.mjs                         # the notebook lesson in the early turn, played by somebody who writes it on two lines and presses Space at Ellen
node tools/early.mjs                          # the early turn's words, and what Maureen says about it
node tools/goalshot.mjs                       # photographs the line under the clock
node tools/crewshots.mjs 1280 720             # photographs the team's panel: calm, scared, somebody missing, the board, and what's left while people talk
node tools/bossshots.mjs 1280 720             # photographs the four showdowns. Add names (z19,count,big,relief) for just those
node tools/quietshots.mjs 1280 720            # photographs the quiet goes, getting ahead, writing somebody back, and looking things up on Night Four
node tools/catshots.mjs 1280 720              # photographs the cat, and the other one. Add names (bag,desk,arch,stray,two,book,say) for just those
node tools/placeshots.mjs                     # photographs the tunnel
node tools/bubshots.mjs                       # puts bubbles up all over the room, and counts the ones on top of somebody
node tools/inbox/check.mjs                    # the receiver only takes in what it should
node tools/sendcheck.mjs                      # the real page tells people, sends, stops when it's told to, and deletes
node tools/logcheck.mjs                       # plays a bit in the real page, saves a play log, and checks it makes sense
node tools/readlog.mjs log.json               # reads somebody's play log out in plain English
node tools/board/check.mjs log.json            # what the playtest board makes of a play log
node tools/board/livecheck.mjs                # the board can get everybody out of the database, in pieces
node tools/board/look.mjs                     # opens the board with a pretend database, presses everything, and photographs it
node tools/beats.mjs 1                        # how much happens between one go and the next, chapter by chapter. Add a chapter number to read it. Aim for two to four things
node tools/insetshot.mjs 1280 720             # photographs The Line in the corner, and checks it goes away again
node tools/timeshot.mjs                       # photographs the clock running on between chapters, and makes sure nobody jumps
node tools/voicecheck.mjs                     # your answers are said out loud, and "Carry on by themselves" works
node tools/doubt.mjs word first               # plays Word for Word in the real page and photographs it. Also: rang, days, all. "last" instead of "first" picks the other answers
node tools/hear.mjs                          # plays every sound into memory and measures how loud it is
node tools/pacecheck.mjs                     # "Automatic" on six pretend computers
node tools/nowshots.mjs 1280 720             # photographs "What now?", "Where you were", and jobs that go together
node tools/tray.mjs                          # makes a coffee in the real page, photographs the tray, and complains if anybody real ever jumps. QUICK=1 skips the coffee
node tools/names.mjs                         # finds two things on the screen object with the same name
node tools/leave.mjs                          # leaves nights at awkward moments, and makes sure nothing from them turns up later
node tools/stuck.mjs                          # a question can always be answered, whichever screen you were on when it was asked
node tools/backweb.mjs                        # every page on the menu has a way back, and starting a night asks before it loses your place
node tools/padweb.mjs                         # plays the early turn with nothing but a controller
node tools/pagecheck.mjs                      # opens the page the way GitHub serves it, then again with no internet (needs it served at localhost:8790/Night-Turn/)
node tools/menu.mjs                           # photographs the menu, the list of nights and the credits
node tools/mind.mjs                           # plays each mind game in the real page and photographs it
node tools/tour.mjs 1280 720                  # photographs the roof, sunrise, torch and endings
node tools/playweb.mjs careful new 1280 720 a # plays the real page in Chrome. Also: none, guess. "two", "n3" or "n4" instead of "new" plays the later nights
node tools/ctl.mjs 1280 720                   # photographs every page of Settings, and gets about it with only the arrow keys
node tools/secret.mjs 60 careful normal         # Night Five: how it goes. Add "read" (with 1 instead of 60) to read it
node tools/secretweb.mjs win 1280 720          # finds and plays Night Five in the real page, photographs it, and checks the play log gives nothing away. Also: lose. LATE=21 only photographs the end. Don't send the owner the pictures
node tools/soak.mjs 20 7                      # the real page, very fast, with everything pressed at random: finds freezes, errors and broken text. The second number is a seed. FROM=3 starts at Night Three, and FROM=5 at Night Five. Run a few whenever you touch view/
```

`playweb.mjs` and the photo tools need Chrome. Set `CHROME` to its path if it isn't at `/usr/bin/google-chrome`. Pictures go in `shots/`.

After changing anything in `core/` or `content/`, run the sweep, the bots and the endings test. On Normal, a careful player should get out about 8 nights in 10, in under 60 minutes, usually at some cost. A player with no notes can finish, but it should be brutal.

## The web page

The repo is also a GitHub Pages site: https://deccyf.github.io/Night-Turn/. The root `index.html` only sends people to `game/`. `js/install.js`, `manifest.webmanifest` and `sw.js` let it be installed from there. The service worker always asks for the newest file first, so a push shows up without anybody clearing anything. Every push to `main` goes live.

The card that shows when somebody shares the link is `game/share.jpg` (make it again with `node tools/sharecard.mjs`) and the `og:` lines at the top of both `index.html` files. Apps remember a card for days, so after changing the picture, give it a new name.

## The art

`art/` builds everything in Blender from Python (`pip install bpy numpy pillow`). The people start from MakeHuman's base model, which is CC0. Put its data folder at `art/makehuman/data` (from https://github.com/makehumancommunity/makehuman), or set `MH_DATA`.

- `room.py` and `line.py` build the two maps. `bake.py` and `bake_line.py` light them: mains, emergency, dark and dawn.
- `world.py` and `bake_world.py` do the same for everything outside, using The Line's houses, lamps and track.
- `cat.py` builds the cat out of nothing but maths: `python3 cat.py sprites`, then `pack`, then `portrait calm,blink,cross`, then `face`.
- `passengers.py` twists four of the portraits into the oddities' faces.
- `lightmaps.py` and `pack.py` write the results into `game/art/`.
- `faces.py` is what makes everybody look different: the shape of each person's head, and their beards. `python3 people.py sketch graham,priya` draws quick ones to look at.
- `people.py` draws portraits and walking figures (`python3 people.py portrait graham calm`, `python3 people.py sprites graham`), then `finish.py faces graham` or `finish.py sprites graham` paints them.
- Light always has to match geometry. If you change a room, bake it again and pack both together.

A full room bake takes 30 to 40 minutes on two processor cores, and much less on a graphics card.

## Worth doing next

1. Check the speed on a real graphics card, on each picture setting. The target is 60 frames a second at 1080p on an RTX 3060 Ti. It was built on a machine with no graphics card, so this has never been measured.
2. Watch somebody play who hasn't read any of this, and time them.
3. Listen to it. The sound's been measured, but nobody who worked on it has heard it.
