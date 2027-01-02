// What the playtest board makes of a play log. node tools/board/check.mjs night-turn-play-log.json
import fs from 'fs'; import { digest } from '../../game/js/view/digest.js';
const d = digest(JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))); console.log(JSON.stringify(d, null, 1)); console.error(`${JSON.stringify(d).length} letters`);
