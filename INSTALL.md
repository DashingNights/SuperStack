# Installation guide

This guide is written for an AI agent that installs SStack for a user. A person can follow the same steps.

## Before you install

1. Identify the host you run in: Claude Code, Codex, or Antigravity.
2. Ask the user which method they want, if they have not said. The plugin is the default where the host supports it, and the standalone file is the default elsewhere.
3. Run `node --version`. The session hook and the installer need Node.js.
4. Tell the user which files the method changes before you run it. Each method writes to the configuration folder of the user, which is listed under each host below.

## Methods

| Method | What it installs | When the guide loads | Hosts |
|---|---|---|---|
| Plugin | The skill and a session hook | At the start of each session | Claude Code, Codex |
| Standalone file | The guide file and a link in the global rules file | At the start of each session | Claude Code, Codex, Antigravity |
| Skill only | The skill folder | When the skill is invoked | Claude Code, Codex, Antigravity |

Install the plugin or the standalone file, and not both, because the guide would then load twice.

## Claude Code

### Plugin

The user types these two commands in Claude Code as separate messages:

```
/plugin marketplace add DashingNights/SuperStack
/plugin install sstack@sstack
```

An agent with a shell runs the same steps as `claude plugin marketplace add DashingNights/SuperStack` and `claude plugin install sstack@sstack`.

The plugin adds the skill `sstack:human-writing` and a `SessionStart` hook. The hook tells the agent to read the guide file, which is the mechanism described under "Limits".

### Standalone file

1. Run `git clone https://github.com/DashingNights/SuperStack`.
2. Run `node SuperStack/install.js claude`.

The installer copies the guide to `~/.claude/HUMAN-WRITING.md` and adds the line `@HUMAN-WRITING.md` to `~/.claude/CLAUDE.md`, between two marker comments. Claude Code imports a file that `CLAUDE.md` links with `@`, which means that the whole guide is in context in every session.

### Skill only

Run `node SuperStack/install.js claude --skill`. The installer copies the skill folder to `~/.claude/skills/human-writing`.

## Codex

### Plugin

```
codex plugin marketplace add DashingNights/SuperStack
codex plugin add sstack@sstack
```

Codex asks the user to review and trust a new hook. The user opens `/hooks` in Codex, trusts the `SessionStart` hook of `sstack`, and starts a new thread.

### Standalone file

Run `node SuperStack/install.js codex`. The installer copies the guide to `~/.codex/HUMAN-WRITING.md` and adds one instruction to `~/.codex/AGENTS.md`, between two marker comments. The instruction tells the agent to read the guide file before it writes prose. The guide is linked and not pasted, because Codex reads at most 32 KiB of `AGENTS.md` files and the guide takes about 21 KiB of that.

### Skill only

Run `node SuperStack/install.js codex --skill`. The installer copies the skill folder to `~/.agents/skills/human-writing`.

## Antigravity

### Standalone file

Run `node SuperStack/install.js antigravity`. The installer copies the guide to `~/.gemini/HUMAN-WRITING.md` and adds one instruction to the global rules file `~/.gemini/GEMINI.md`, between two marker comments.

### Skill only

Run `node SuperStack/install.js antigravity --skill`. The installer copies the skill folder to `~/.gemini/config/skills/human-writing`. If Antigravity does not list the skill afterwards, copy the folder `skills/human-writing` into `.agents/skills/` of the workspace.

This repository holds no Antigravity plugin.

## What the installer does to existing files

- A rules file that already exists keeps its content. The installer only adds or replaces the part between its own two marker comments, and a second run therefore changes nothing.
- A guide file that already exists with different content is saved under the same name with the ending `.bak` before it is replaced.
- A `CLAUDE.md` that already contains the line `@HUMAN-WRITING.md` is left unchanged.

## Verify

1. Start a new session, because a running session does not load the change.
2. Ask the agent: "Which writing guide do you follow, and in which order does it place the claim and the case?" An agent that loaded the guide answers that the concrete case comes first and the claim comes after it.
3. Run `node SuperStack/test.js` to check the installer and the hook. It installs into a temporary folder and prints `ok`.

## Update

Run `git pull` in the clone and run the same `install.js` command again. For a plugin, the user runs `/plugin update sstack@sstack` in Claude Code, or `codex plugin marketplace upgrade` in Codex.

## Uninstall

| Method | Command |
|---|---|
| Claude Code plugin | `/plugin uninstall sstack@sstack` |
| Codex plugin | `codex plugin remove sstack` |
| Standalone file | `node SuperStack/install.js <host> --uninstall` |
| Skill only | `node SuperStack/install.js <host> --skill --uninstall` |

The uninstall of the standalone file removes the link from the rules file. It only deletes the guide file where the file is unchanged since the install.

## Limits

- A host cuts the output of a hook at about 10,000 characters, and the guide holds about 21,000. The hook therefore only names the guide file, and the guide takes effect once the agent has read that file. The standalone file on Claude Code does not have this limit.
- On Codex and Antigravity the standalone link is an instruction to read the file and not an import. Its effect depends on the agent following that instruction.
- The Antigravity paths are taken from the Antigravity documentation and from guides by other authors. `test.js` checks that the installer writes to those paths, and it does not check that Antigravity reads them.
