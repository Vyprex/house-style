// The kit's server for a suite, on a port the system says is free. A port picked by the suite can be
// held already by another serve.mjs, and then its own dies unseen and the suite tests that one's
// files: with a fault planted, all passed (measured 2026-11-07).

import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const serve = join(dirname(fileURLToPath(import.meta.url)), '..', 'tools', 'serve.mjs');

/** Starts it and waits for it to say its port: { server, port }; throws if it does not. */
export function serveKit() {
    const server = spawn(process.execPath, [serve, '0'], { stdio: ['ignore', 'pipe', 'ignore'] });
    return new Promise((good, bad) => {
        server.once('exit', code => bad(new Error(`serve.mjs ended with ${code} before saying its port`)));
        server.stdout.once('data', said => {
            const port = /localhost:(\d+)/.exec(String(said))?.[1];
            if (port) good({ server, port }); else bad(new Error(`serve.mjs said no port: ${said}`));
        });
    });
}
