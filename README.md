# Night Turn

A psychological horror game about a run of four night turns in a train operations control room. Night One takes about an hour, Night Two about 45 minutes, and the last two about half an hour each. They're better in order, because each night remembers how the last one ended.

New to it? Start with **Your last early turn**. It's ten quiet minutes that show you how everything works.

You're the duty controller. You talk to people, write things down, and keep trains moving. What you don't write down can change.

**It's for adults.** Sustained dread, darkness, being watched, people disappearing, sudden loud noises and flashing light. No gore, and nobody is hit by a train. Jump scares and flashing can be turned off in Settings and controls.

## Play it now

**[Open Night Turn](https://deccyf.github.io/Night-Turn/)** in Chrome or Edge on a computer. There's nothing to download. To give it its own window and icon, choose **Install as an app** on its menu.

Each browser keeps its own saved nights, so stick to one.

## Testing it for somebody

When you sign on, the game tells you that it sends whoever made it a short log of how you get on, and asks if that's all right. It's the name you typed in, how far you got, how long it took, how each night ended and anything that broke. Your notebook is never in it. You can say no there, or change your mind later in **Settings and controls**, then **Play log**, which also deletes what's been sent. You can write down anything that annoyed you on that page too, or press **Save play log** to keep a copy.

## Play it without the internet

You need [Node.js](https://nodejs.org) (the "LTS" version), once.

1. Download this project: green **Code** button, then **Download ZIP**, and unzip it.
2. On Windows, double-click **play.bat**. On a Mac or Linux, open a terminal in the folder and run `npm start`.
3. It opens in your browser at http://localhost:8080. Chrome or Edge is best.

Opening `game/index.html` directly won't work. Browsers block that kind of page from loading its own files.

## Controls

Mouse and keyboard, or a controller. Pictures of both are in the game, under Settings and controls.

## What's in the folders

| Folder | What it is |
| --- | --- |
| `game/` | The whole game. This is all that's needed to play. |
| `art/` | The scripts that build the rooms, the railway, the people and the portraits in Blender. |
| `tools/` | Automatic players that test the game. |
| `CLAUDE.md` | Notes for Claude Code: how it fits together, and the rules it has to keep. |

## Improving it with Claude Code

Open this folder in Claude Code and ask in plain English. Good first jobs are in the last section of `CLAUDE.md`. The most useful one is checking how fast it runs on a real graphics card, which hasn't been done yet.

## Licences

Everything used, with its licence, is in `game/licences.txt`, and in the game under Settings and controls, Credits. Every person, station, company and train is invented.
