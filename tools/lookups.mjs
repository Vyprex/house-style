// What sessions in the house's folders looked up on the web, and how often Context7 was called, from
// this device's transcripts. A measurement to read: it decides nothing and changes nothing.
//   node tools/lookups.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const root = join(homedir(), '.claude', 'projects');
const house = readdirSync(root).filter((n) => /--Coding-/.test(n));

const rows = [], context7 = {}, sessions = {}, seen = new Set();
const walk = (d, each) => {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) walk(p, each);
    else if (n.endsWith('.jsonl')) each(p);
  }
};
for (const folder of house) {
  const project = folder.replace(/^.*--Coding-(Projects-)?/, '');
  walk(join(root, folder), (file) => {
    sessions[project] = (sessions[project] ?? 0) + 1;
    for (const line of readFileSync(file, 'utf8').split('\n')) {
      if (!/"WebSearch"|"WebFetch"|context7/.test(line)) continue;
      let o;
      try { o = JSON.parse(line); } catch { continue; }
      const content = o.message?.content;
      if (!Array.isArray(content)) continue;
      for (const c of content) {
        if (c?.type !== 'tool_use' || seen.has(c.id)) continue;
        seen.add(c.id);
        if (c.name.includes('context7')) context7[c.name] = (context7[c.name] ?? 0) + 1;
        else if (c.name === 'WebSearch' || c.name === 'WebFetch') {
          rows.push({ project, tool: c.name, what: String(c.input?.query ?? c.input?.url ?? '') });
        }
      }
    }
  });
}

console.log('transcripts per project:', JSON.stringify(sessions));
console.log('Context7 tool calls:', JSON.stringify(context7));
console.log('web lookups:', rows.length);
for (const r of rows) console.log(`${r.project} ${r.tool}: ${r.what.slice(0, 120)}`);
