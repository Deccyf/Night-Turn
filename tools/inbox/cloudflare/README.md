# The receiver for Night Turn's play logs

It takes in the short version of somebody's play log and keeps it in a private database, for the owner's playtest board. Nobody can read anything back out of it, and it doesn't keep anybody's address. It runs on Cloudflare's free plan.

`worker.js` in here is made from `../worker.js`. Don't edit it: run `npm run inbox` in the main folder instead.
