import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const fanApiScript = fs.readFileSync(path.join(rootDir, 'data', 'fanapi-bundle.js'), 'utf8');
const appDataScript = fs.readFileSync(path.join(rootDir, 'data', 'app-data.js'), 'utf8');

new Function(fanApiScript)();
new Function(appDataScript)();
