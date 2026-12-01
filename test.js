'use strict';
const assert = require('assert');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const home = fs.mkdtempSync(path.join(os.tmpdir(), 'sstack-'));
const env = { ...process.env, HOME: home, USERPROFILE: home };
const run = (...args) => execFileSync(process.execPath, [path.join(__dirname, 'install.js'), ...args], { env });
const at = (...parts) => path.join(home, ...parts);
const read = (...parts) => fs.readFileSync(at(...parts), 'utf8');
const count = (text, part) => text.split(part).length - 1;

for (const [host, dir, rules] of [
  ['claude', '.claude', 'CLAUDE.md'],
  ['codex', '.codex', 'AGENTS.md'],
  ['antigravity', '.gemini', 'GEMINI.md'],
]) {
  fs.mkdirSync(at(dir), { recursive: true });
  fs.writeFileSync(at(dir, rules), 'existing rules\n');
  run(host);
  run(host);
  const text = read(dir, rules);
  assert(text.startsWith('existing rules\n'), `${host}: existing rules are kept`);
  assert.strictEqual(count(text, 'sstack:human-writing:start'), 1, `${host}: one link after two installs`);
  assert(fs.existsSync(at(dir, 'HUMAN-WRITING.md')), `${host}: guide is copied`);
  run(host, '--uninstall');
  assert.strictEqual(read(dir, rules), 'existing rules\n', `${host}: rules file is restored`);
  assert(!fs.existsSync(at(dir, 'HUMAN-WRITING.md')), `${host}: guide is removed`);
}

fs.writeFileSync(at('.claude', 'CLAUDE.md'), '@HUMAN-WRITING.md\n');
fs.writeFileSync(at('.claude', 'HUMAN-WRITING.md'), 'my own guide\n');
run('claude');
assert.strictEqual(read('.claude', 'CLAUDE.md'), '@HUMAN-WRITING.md\n', 'an existing link is not duplicated');
const backup = fs.readdirSync(at('.claude')).find((name) => name.endsWith('.bak'));
assert.strictEqual(read('.claude', backup), 'my own guide\n', 'an edited guide is backed up before it is replaced');

fs.rmSync(at('.codex', 'AGENTS.md'));
run('codex');
assert(read('.codex', 'AGENTS.md').startsWith('<!-- sstack'), 'a missing rules file is created');

run('claude', '--skill');
assert(fs.existsSync(at('.claude', 'skills', 'human-writing', 'SKILL.md')), 'skill is copied');
assert(fs.existsSync(at('.claude', 'skills', 'human-writing', 'HUMAN-WRITING.md')), 'skill carries the guide');
run('claude', '--skill', '--uninstall');
assert(!fs.existsSync(at('.claude', 'skills', 'human-writing')), 'skill is removed');

const hook = JSON.parse(execFileSync(process.execPath, [path.join(__dirname, 'hooks', 'load-guide.js')]));
const context = hook.hookSpecificOutput.additionalContext;
assert(context.length < 10000, 'hook output stays under the cap');
assert(fs.existsSync(context.match(/read (.+HUMAN-WRITING\.md)/)[1]), 'hook names a guide file that exists');

for (const file of ['.claude-plugin/plugin.json', '.claude-plugin/marketplace.json', '.codex-plugin/plugin.json', '.agents/plugins/marketplace.json', 'hooks/session-start.json']) {
  JSON.parse(fs.readFileSync(path.join(__dirname, file), 'utf8'));
}

fs.rmSync(home, { recursive: true, force: true });
console.log('ok');
