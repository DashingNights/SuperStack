#!/usr/bin/env node
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');

const SKILL = 'human-writing';
const GUIDE = 'HUMAN-WRITING.md';
const SRC = path.join(__dirname, 'skills', SKILL);
const START = `<!-- sstack:${SKILL}:start -->`;
const END = `<!-- sstack:${SKILL}:end -->`;

const HOSTS = {
  claude: { dir: '.claude', rules: 'CLAUDE.md', skills: path.join('.claude', 'skills'), imports: true },
  codex: { dir: '.codex', rules: 'AGENTS.md', skills: path.join('.agents', 'skills') },
  antigravity: { dir: '.gemini', rules: 'GEMINI.md', skills: path.join('.gemini', 'config', 'skills') },
};

const args = process.argv.slice(2);
const host = HOSTS[args[0]];
if (!host) {
  console.error('Usage: node install.js <claude|codex|antigravity> [--skill] [--uninstall]');
  process.exit(1);
}
const uninstall = args.includes('--uninstall');
const home = os.homedir();
const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '');

function stripBlock(text) {
  const from = text.indexOf(START);
  const to = text.indexOf(END);
  if (from < 0 || to < from) return text;
  const before = text.slice(0, from).replace(/\s+$/, '');
  const after = text.slice(to + END.length).replace(/^\s+/, '');
  return `${before}\n${after}`.replace(/^\n/, '');
}

if (args.includes('--skill')) {
  const dest = path.join(home, host.skills, SKILL);
  if (uninstall) fs.rmSync(dest, { recursive: true, force: true });
  else fs.cpSync(SRC, dest, { recursive: true });
  console.log(`${uninstall ? 'Removed' : 'Installed'} skill at ${dest}`);
} else {
  const dir = path.join(home, host.dir);
  const guide = path.join(dir, GUIDE);
  const rules = path.join(dir, host.rules);
  const source = fs.readFileSync(path.join(SRC, GUIDE), 'utf8');

  if (uninstall) {
    if (read(guide) === source) fs.rmSync(guide);
    else if (fs.existsSync(guide)) console.log(`Kept ${guide}, because it was edited after the install.`);
    if (fs.existsSync(rules)) fs.writeFileSync(rules, stripBlock(read(rules)));
    console.log(`Removed the link from ${rules}`);
  } else {
    fs.mkdirSync(dir, { recursive: true });
    const existing = read(guide);
    if (existing && existing !== source) {
      const backup = `${guide}.${Date.now()}.bak`;
      fs.copyFileSync(guide, backup);
      console.log(`Saved the previous guide as ${backup}`);
    }
    fs.writeFileSync(guide, source);

    const link = host.imports
      ? `@${GUIDE}`
      : `Before you write any prose, read ${guide} in full and follow it for all prose in this session.`;
    const current = stripBlock(read(rules));
    if (host.imports && current.includes(link)) {
      console.log(`${rules} already links the guide.`);
    } else {
      const body = `${current.replace(/\s+$/, '')}\n\n${START}\n${link}\n${END}\n`;
      fs.writeFileSync(rules, body.replace(/^\n+/, ''));
      console.log(`Linked the guide from ${rules}`);
    }
    console.log(`Installed the guide at ${guide}. Start a new session to load it.`);
  }
}
