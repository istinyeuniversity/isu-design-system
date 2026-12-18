#!/usr/bin/env node
import { checkAgentGuide, installAgentGuide, SKILL_DIR } from './agents.mjs';

const usage = `Usage: npx isu-design-system agents [--check]

  agents          Copy the agent guide into ${SKILL_DIR}/ (plus a Claude Code
                  skill stub) and point AGENTS.md / CLAUDE.md at it.
                  Run it in the project root; run it again after upgrading.
  agents --check  Exit 1 when the copied guide does not match this package.`;

const [command, ...flags] = process.argv.slice(2);
const unknown = flags.filter((flag) => flag !== '--check');

if (command !== 'agents' || unknown.length) {
  console.error(usage);
  process.exit(command === '--help' || command === '-h' ? 0 : 1);
}

if (flags.includes('--check')) {
  const problems = checkAgentGuide();
  if (problems.length) {
    console.error(`isu-design-system agent guide is out of date:\n  ${problems.join('\n  ')}\nRun: npx isu-design-system agents`);
    process.exit(1);
  }
  console.log('isu-design-system agent guide is up to date.');
} else {
  const written = installAgentGuide();
  console.log(`isu-design-system agent guide installed:\n  ${written.join('\n  ')}`);
}
