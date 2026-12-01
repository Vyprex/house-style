// Scans sibling house-interface project manifests for project-owned UI parts, screen patterns
// and UI/interaction modules (under "## Own parts & reusable code" or "### Own parts & reusable
// code"), checks that listed repo-relative paths exist on disk, and prints them alongside the
// "## Declined" section of interface/INTERFACE.md so another project sees what already exists
// before building a second copy.
//
// Usage: node tools/own-parts.mjs [projects-dir] [interface-md]

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const OWN_HEADING = /^(#{2,3})\s+Own parts & reusable code\s*$/i;
const DECLINED_HEADING = /^##\s+Declined\s*$/i;
const HOUSE_INTERFACE_LINE = /\*\*House interface:\*\*\s+up to (H\d+)\b/i;
const PLACEHOLDER_ITEM = /^none\.?$/i;

// Extracts the house interface level (e.g. "H0", "H5") from a manifest, or null if the project
// does not participate in the house interface.
export function extractHouseInterface(markdown) {
    const clean = markdown.replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, '');
    const match = HOUSE_INTERFACE_LINE.exec(clean);
    return match ? match[1].toUpperCase() : null;
}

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

function isRepoRelativePath(token, inLeadParens) {
    if (!token || /\s/.test(token)) return false;
    if (/^(?:https?:\/\/|\/|\.\.?\/|-|\$|<|~)/.test(token)) return false;
    if (/[*?]/.test(token)) return false;
    if (!token.includes('/')) return false;
    const cleaned = token.replace(/(?::\d+(?:-\d+)?|#L\d+(?:-L?\d+)?)$/, '');
    if (inLeadParens) return true;
    const segments = cleaned.split('/').filter(Boolean);
    if (cleaned.endsWith('/')) return segments.length >= 1;
    const last = segments[segments.length - 1] || '';
    return segments.length >= 3 || /\.[A-Za-z0-9]+$/.test(last);
}

// Extracts repo-relative file/directory paths referenced in backticks within a bullet item.
export function extractItemPaths(item) {
    const leadMatch = /^\*\*[^*]+\*\*\s*\(([^)]+)\)/.exec(item);
    const leadEnd = leadMatch ? leadMatch[0].length : 0;
    const paths = [];
    const seen = new Set();
    const codeRe = /`([^`]+)`/g;
    let m;
    while ((m = codeRe.exec(item)) !== null) {
        const raw = m[1].trim();
        const inLead = leadEnd > 0 && m.index < leadEnd;
        if (!isRepoRelativePath(raw, inLead)) continue;
        const cleaned = raw.replace(/(?::\d+(?:-\d+)?|#L\d+(?:-L?\d+)?)$/, '');
        if (!seen.has(cleaned)) {
            seen.add(cleaned);
            paths.push(cleaned);
        }
    }
    return paths;
}

export function scanOwnParts({ projectsDir, interfaceFile }) {
    if (!existsSync(projectsDir) || !statSync(projectsDir).isDirectory()) {
        throw new Error(`Projects folder not found: ${projectsDir}`);
    }

    const entries = readdirSync(projectsDir, { withFileTypes: true })
        .filter(d => d.isDirectory())
        .map(d => d.name)
        .sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));

    let withManifest = 0;
    let houseInterfaceCount = 0;
    let missingPathCount = 0;
    const projects = [];

    for (const name of entries) {
        const projectDir = join(projectsDir, name);
        const manifestPath = join(projectDir, 'PROJECT_MANIFEST.md');
        if (!existsSync(manifestPath)) continue;
        withManifest++;
        const text = readFileSync(manifestPath, 'utf8');
        const houseInterface = extractHouseInterface(text);
        if (!houseInterface) continue;
        houseInterfaceCount++;
        const rawItems = extractSectionItems(text, OWN_HEADING);
        const items = rawItems.map(itemText => {
            const paths = extractItemPaths(itemText);
            const missingPaths = paths.filter(p => !existsSync(join(projectDir, p)));
            missingPathCount += missingPaths.length;
            return { text: itemText, paths, missingPaths };
        });
        projects.push({ name, houseInterface, items });
    }

    let declined = [];
    if (interfaceFile && existsSync(interfaceFile)) {
        declined = extractSectionItems(readFileSync(interfaceFile, 'utf8'), DECLINED_HEADING);
    }

    return {
        scanned: entries.length,
        withManifest,
        houseInterfaceCount,
        missingPathCount,
        projects: projects.filter(p => p.items.length > 0),
        declined,
    };
}

export function formatOwnParts(result) {
    const out = [];
    const missingNote = result.missingPathCount > 0
        ? `; ${result.missingPathCount} missing path${result.missingPathCount === 1 ? '' : 's'}`
        : '';
    out.push(`Scanned ${result.houseInterfaceCount} house-interface projects of ${result.scanned} (${result.projects.length} with own parts${missingNote})`);
    out.push('');
    out.push('## Project-owned parts & reusable code');
    if (result.projects.length === 0) {
        out.push('(none listed yet)');
    } else {
        for (const p of result.projects) {
            out.push('');
            out.push(`### ${p.name}`);
            out.push(`**House interface:** up to ${p.houseInterface}`);
            for (const item of p.items) {
                const flag = item.missingPaths.length > 0
                    ? (item.paths.length > 1
                        ? ` [MISSING PATH] (${item.missingPaths.join(', ')})`
                        : ' [MISSING PATH]')
                    : '';
                out.push(`- ${item.text}${flag}`);
            }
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
