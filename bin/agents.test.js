// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildSkillFiles, checkAgentGuide, CLAUDE_SKILL_DIR, installAgentGuide, POINTER, SKILL_DIR } from './agents.mjs';

let projectDir;
const read = (path) => readFileSync(join(projectDir, path), 'utf8');
const write = (path, text) => writeFileSync(join(projectDir, path), text);

beforeEach(() => {
  projectDir = mkdtempSync(join(tmpdir(), 'isu-agents-'));
});
afterEach(() => {
  rmSync(projectDir, { recursive: true, force: true });
});

describe('agent guide setup', () => {
  it('turns docs/agents into a skill with SKILL.md as entry', () => {
    const files = buildSkillFiles();
    expect(Object.keys(files)).toContain('SKILL.md');
    expect(Object.keys(files)).not.toContain('index.md');
    expect(files['SKILL.md']).toMatch(/^---\nname: isu-design-system\ndescription: .+\n---\n/);
    expect(files['SKILL.md']).toContain(`<!-- isu-design-system ${JSON.parse(readFileSync('package.json', 'utf8')).version};`);
    for (const text of Object.values(files)) expect(text).not.toContain('](index.md');
  });

  it('creates AGENTS.md, the skill and the Claude stub in an empty project', () => {
    installAgentGuide({ projectDir });
    expect(read('AGENTS.md')).toBe(`${POINTER}\n`);
    expect(existsSync(join(projectDir, SKILL_DIR, 'classes.md'))).toBe(true);
    expect(read(`${CLAUDE_SKILL_DIR}/SKILL.md`)).toContain(`${SKILL_DIR}/SKILL.md`);
    expect(checkAgentGuide({ projectDir })).toEqual([]);
  });

  it('appends the pointer once and keeps existing instructions', () => {
    write('AGENTS.md', '# Project\n\nRun tests in Docker.');
    installAgentGuide({ projectDir });
    installAgentGuide({ projectDir });
    expect(read('AGENTS.md')).toBe(`# Project\n\nRun tests in Docker.\n\n${POINTER}\n`);
  });

  it('replaces the old node_modules pointer', () => {
    write('AGENTS.md', '# Project\nUI uses isu-design-system: before UI work, read node_modules/isu-design-system/docs/agents/index.md.\nMore.\n');
    installAgentGuide({ projectDir });
    expect(read('AGENTS.md')).toBe(`# Project\n${POINTER}\nMore.\n`);
  });

  it('writes to CLAUDE.md when Claude Code would not read AGENTS.md', () => {
    write('CLAUDE.md', '# Claude rules\n');
    installAgentGuide({ projectDir });
    expect(read('CLAUDE.md')).toContain(POINTER);
    expect(existsSync(join(projectDir, 'AGENTS.md'))).toBe(false);
  });

  it('leaves CLAUDE.md alone when it imports AGENTS.md', () => {
    write('AGENTS.md', '# Shared\n');
    write('CLAUDE.md', '@AGENTS.md\n');
    installAgentGuide({ projectDir });
    expect(read('CLAUDE.md')).toBe('@AGENTS.md\n');
    expect(read('AGENTS.md')).toContain(POINTER);
  });

  it('reports a stale or edited copy and removes pages the package dropped', () => {
    installAgentGuide({ projectDir });
    write(`${SKILL_DIR}/SKILL.md`, read(`${SKILL_DIR}/SKILL.md`).replace(/isu-design-system \S+;/, 'isu-design-system 2.0.0;'));
    write(`${SKILL_DIR}/old-page.md`, 'gone');
    expect(checkAgentGuide({ projectDir })).toEqual(expect.arrayContaining([
      expect.stringContaining('the guide is for 2.0.0'),
    ]));
    installAgentGuide({ projectDir });
    expect(existsSync(join(projectDir, SKILL_DIR, 'old-page.md'))).toBe(false);
    expect(checkAgentGuide({ projectDir })).toEqual([]);
  });

  it('reports a missing guide', () => {
    expect(checkAgentGuide({ projectDir })).toEqual([`${SKILL_DIR}/SKILL.md is missing`]);
  });
});
