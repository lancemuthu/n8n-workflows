// Switches the AntsData node type used by every workflow template.
//
//   node scripts/set-node-type.mjs custom   -> CUSTOM.antsData (node loaded via N8N_CUSTOM_EXTENSIONS)
//   node scripts/set-node-type.mjs npm      -> @antsdata/n8n-nodes-antsdata.antsData (installed as a community package)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const TYPES = {
	custom: 'CUSTOM.antsData',
	npm: '@antsdata/n8n-nodes-antsdata.antsData',
};

const target = TYPES[process.argv[2]];
if (!target) {
	console.error('Usage: node scripts/set-node-type.mjs <custom|npm>');
	process.exit(1);
}

const dir = fileURLToPath(new URL('../workflows/', import.meta.url));
for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
	const path = join(dir, file);
	const wf = JSON.parse(readFileSync(path, 'utf8'));
	let changed = 0;
	for (const n of wf.nodes) {
		if (/(^|\.)antsData$/.test(n.type) && n.type !== target) {
			n.type = target;
			changed++;
		}
	}
	if (changed) writeFileSync(path, JSON.stringify(wf, null, 2) + '\n', 'utf8');
	console.log(`${file}: ${changed} node(s) updated`);
}
