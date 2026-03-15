import { readdir, readFile } from 'fs/promises';
import { join } from 'path';

const API_URL = 'http://localhost:3000/telemetry';
const EVENTS_DIR = new URL('../events', import.meta.url).pathname;

const files = await readdir(EVENTS_DIR);

for (const file of files.filter(f => f.endsWith('.json'))) {
  const json = JSON.parse(await readFile(join(EVENTS_DIR, file), 'utf8'));
  const body = json.body;

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  console.log(`${file}: ${res.status} - ${data.message || data.error}`);
}
