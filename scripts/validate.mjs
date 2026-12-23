// Validates every workflow template in ./workflows.
// - JSON structure, unique node names, connections point to existing nodes
// - no embedded credentials or API keys
// - every AntsData endpoint node uses a known v2 endpoint and fills its required / anyOf fields
//
// Schema source: ANTSDATA_SCHEMA (local path) or the published n8n-nodes-antsdata schema.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WORKFLOW_DIR = fileURLToPath(new URL('../workflows/', import.meta.url));
const SCHEMA_URL =
	'https://raw.githubusercontent.com/lancemuthu/n8n-nodes-antsdata/main/nodes/AntsData/schema/antsdata-v2-schema.json';

async function loadSchema() {
	if (process.env.ANTSDATA_SCHEMA) return JSON.parse(readFileSync(process.env.ANTSDATA_SCHEMA, 'utf8'));
	const res = await fetch(SCHEMA_URL);
	if (!res.ok) throw new Error(`Could not download schema: HTTP ${res.status}`);
	return res.json();
}

const isAntsDataNode = (n) => /(^|\.)antsData$/.test(n.type);
const filled = (v) => v !== undefined && v !== null && v !== '' && v !== 0 && !(Array.isArray(v) && v.length === 0);

const schema = await loadSchema();
const endpoints = new Map(schema.endpoints.map((e) => [`${e.platform}/${e.resource}`, e]));

const files = readdirSync(WORKFLOW_DIR).filter((f) => f.endsWith('.json'));
let errors = 0;
const fail = (file, msg) => {
	errors++;
	console.error(`✗ ${file}: ${msg}`);
};

for (const file of files) {
	const errorsBefore = errors;
	const raw = readFileSync(join(WORKFLOW_DIR, file), 'utf8');
	let wf;
	try {
		wf = JSON.parse(raw);
	} catch (e) {
		fail(file, `invalid JSON: ${e.message}`);
		continue;
	}

	if (/ants_[A-Za-z0-9]{10,}/.test(raw)) fail(file, 'contains something that looks like an AntsData API key');
	if (!wf.name) fail(file, 'missing workflow name');
	if (!Array.isArray(wf.nodes) || wf.nodes.length === 0) {
		fail(file, 'no nodes');
		continue;
	}

	const names = new Set();
	for (const n of wf.nodes) {
		if (names.has(n.name)) fail(file, `duplicate node name "${n.name}"`);
		names.add(n.name);
		if (n.credentials) fail(file, `node "${n.name}" embeds credentials; remove them before committing`);
	}

	for (const [from, conn] of Object.entries(wf.connections ?? {})) {
		if (!names.has(from)) fail(file, `connection from unknown node "${from}"`);
		for (const branch of conn.main ?? []) {
			for (const target of branch ?? []) {
				if (!names.has(target.node)) fail(file, `connection to unknown node "${target.node}"`);
			}
		}
	}

	for (const n of wf.nodes.filter(isAntsDataNode)) {
		const p = n.parameters ?? {};
		if (p.resource !== 'endpoint') continue;
		const ep = endpoints.get(p.endpoint);
		if (!ep) {
			fail(file, `node "${n.name}" uses unknown endpoint "${p.endpoint}"`);
			continue;
		}
		for (const f of ep.fields.filter((f) => f.required)) {
			if (!filled(p[`f_${f.name}`])) fail(file, `node "${n.name}" is missing required field "${f.name}"`);
		}
		for (const group of ep.anyOf ?? []) {
			if (!group.fields.some((name) => filled(p[`f_${name}`]))) {
				fail(file, `node "${n.name}" needs at least one of: ${group.fields.join(', ')}`);
			}
		}
		const known = new Set(ep.fields.map((f) => `f_${f.name}`));
		for (const key of Object.keys(p).filter((k) => k.startsWith('f_'))) {
			if (!known.has(key)) fail(file, `node "${n.name}" sets "${key.slice(2)}", which is not a v2 field of ${p.endpoint}`);
		}
	}

	if (errors === errorsBefore) console.log(`✓ ${file}`);
}

if (errors) {
	console.error(`\n${errors} problem(s) found.`);
	process.exit(1);
}
console.log(`\nAll ${files.length} workflows are valid.`);
