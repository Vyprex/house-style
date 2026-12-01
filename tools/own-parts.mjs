// Scans sibling project manifests for project-owned UI parts, patterns and reusable code
// (under a "## Own parts & reusable code" or "### Own parts & reusable code" heading), plus
// the "## Declined" section of interface/INTERFACE.md, and prints one compact live list so
// another project sees what already exists before building a second copy.
//
// Usage: node tools/own-parts.mjs [projects-dir] [interface-md]

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const OWN_HEADING = /^(#{2,3})\s+Own parts & reusable code\s*$/i;
const DECLINED_HEADING = /^##\s+Declined\s*$/i;
const PLACEHOLDER_ITEM = /^none\.?$/i;

// Extracts top-level bullet items from a markdown section whose heading matches headingRe,
// stopping at the next heading of the same or higher level or a horizontal rule.
export function extractSectionItems(markdown, headingRe) {
    const clean = markdown.replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, '');
    const lines = clean.split('\n');
    let level = 0;
    const body = [];

    for (const line of lines) {
        if (level === 0) {
            const match = headingRe.exec(line);
            if (match) level = match[1] ? match[1].length : 2;
            continue;
        }
        const nextHeading = /^(#{1,6})\s+/.exec(line);
        if (nextHeading && nextHeading[1].length <= level) break;
        if (/^---+\s*$/.test(line)) break;
        body.push(line);
    }

    const items = [];
    let current = '';
    for (const line of body) {
        const bullet = /^[*-]\s+(.*)$/.exec(line);
        if (bullet) {
            if (current) items.push(current);
            current = bullet[1].trim();
        } else if (current && /^\s+\S/.test(line)) {
            current += ' ' + line.trim();
        } else if (line.trim() === '') {
            if (current) {
                items.push(current);
                current = '';
            }
        }
    }
    if (current) items.push(current);

    return items.filter(item => item.length > 0 && !PLACEHOLDER_ITEM.test(item));
}

export function scanOwnParts({ projectsDir, interfaceFile }) {
    if (!existsSync(projectsDir) || !statSync(projectsDir).isDirectory()) {
        throw new Error(`Projects folder not found: ${projectsDir}`);
    }

    const entries = readdirSync(projectsDir, { withFileTypes: true })
        .filter(d => d.isDirectory())
        .map(d => d.name)
        .sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));

    const projects = [];
    for (const name of entries) {
        const manifestPath = join(projectsDir, name, 'PROJECT_MANIFEST.md');
        if (!existsSync(manifestPath)) continue;
        const text = readFileSync(manifestPath, 'utf8');
        const items = extractSectionItems(text, OWN_HEADING);
        projects.push({ name, items });
    }

    let declined = [];
    if (interfaceFile && existsSync(interfaceFile)) {
        declined = extractSectionItems(readFileSync(interfaceFile, 'utf8'), DECLINED_HEADING);
    }

    return {
        scanned: entries.length,
        withManifest: projects.length,
        projects: projects.filter(p => p.items.length > 0),
        declined,
    };
}

export function formatOwnParts(result) {
    const out = [];
    out.push(`Scanned ${result.scanned} projects (${result.projects.length} with own parts)`);
    out.push('');
    out.push('## Project-owned parts & reusable code');
    if (result.projects.length === 0) {
        out.push('(none listed yet)');
    } else {
        for (const p of result.projects) {
            out.push('');
            out.push(`### ${p.name}`);
            for (const item of p.items) out.push(`- ${item}`);
        }
    }
    out.push('');
    out.push('## Declined in INTERFACE.md');
    if (result.declined.length === 0) {
        out.push('(none)');
    } else {
        for (const item of result.declined) out.push(`- ${item}`);
    }
    return out.join('\n') + '\n';
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
    const here = resolve(dirname(fileURLToPath(import.meta.url)), '..');
    const projectsDir = process.argv[2] ? resolve(process.argv[2]) : resolve(here, '..', 'Projects');
    const interfaceFile = process.argv[3] ? resolve(process.argv[3]) : resolve(here, 'interface', 'INTERFACE.md');
    try {
        const result = scanOwnParts({ projectsDir, interfaceFile });
        process.stdout.write(formatOwnParts(result));
    } catch (err) {
        process.stderr.write(`${err.message}\n`);
        process.exit(1);
    }
}
