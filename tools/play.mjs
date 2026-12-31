// Plays the game on this computer. npm start, or double-click play.bat
import { exec } from 'child_process'; import { serve } from './serve.mjs';
const port = +process.env.PORT || 8080, url = `http://localhost:${port}`; await serve(port);
console.log(`Night Turn is at ${url}\nLeave this window open while you play. Close it to stop.`);
exec(process.platform === 'win32' ? `start "" "${url}"` : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`, () => {});
