# SuperStack

SStack is a stack of skills and workflows for AI agents. Its first skill is `human-writing`, a writing guide that an agent follows for every kind of prose.

## human-writing

A model by default states its claim first and removes the steps that lead to it. The guide reverses that order for a reader who builds understanding from the bottom up: the concrete case comes first, then how it works, then what follows from it, and the decision comes last.

The guide covers these parts:

- The order of ideas, and the linking sentence where the topic changes
- Sentences in a formal register that each carry one reason
- Chat replies and reports of development work, at a full length and a concise length
- Headings, diagrams, and tables, with the cheapest diagram form that shows the shape
- Presentation mode for slides that a speaker presents
- UI text, and an exemption for fiction
- Patterns to avoid

The full text is in [skills/human-writing/HUMAN-WRITING.md](skills/human-writing/HUMAN-WRITING.md).

## Install

Claude Code, as a plugin with the skill and a session hook:

```
/plugin marketplace add DashingNights/SuperStack
/plugin install sstack@sstack
```

Codex, as a plugin with the skill and a session hook:

```
codex plugin marketplace add DashingNights/SuperStack
codex plugin add sstack@sstack
```

Claude Code, Codex, or Antigravity, as a standalone file that the global rules file links to:

```
git clone https://github.com/DashingNights/SuperStack
node SuperStack/install.js claude
```

The last word is `claude`, `codex`, or `antigravity`. The hook and the installer need Node.js. Every method, with its limits and its uninstall step, is described in [INSTALL.md](INSTALL.md).

## For AI agents

If a user asks you to install SStack or the human-writing guide, read [INSTALL.md](INSTALL.md) in full and follow the section for the host you run in.
