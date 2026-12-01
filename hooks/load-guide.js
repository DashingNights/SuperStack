'use strict';
// Hook output is capped at about 10,000 characters and the guide is about 21,000,
// so the hook names the file and the agent reads it.
const path = require('path');

const guide = path.join(__dirname, '..', 'skills', 'human-writing', 'HUMAN-WRITING.md');
const context =
  `The sstack human-writing guide is active. Before you write any prose in this session, ` +
  `chat replies included, read ${guide} in full and follow it for all prose. ` +
  `An output style such as Concise sets the length of a reply only.`;

process.stdout.write(JSON.stringify({
  hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: context },
}));
