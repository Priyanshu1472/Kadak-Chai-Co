// backend/.env.example must work as-is (README: "cp .env.example .env" then "npm run dev"),
// and the startup checks must still refuse unsafe admin settings.
// Each case starts a separate Node process with ONLY the given variables
// (dotenv reads the file named by DOTENV_CONFIG_PATH, never the real .env).
import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const backendDir = path.resolve(import.meta.dirname, '..');
const example = readFileSync(path.join(backendDir, '.env.example'), 'utf8');

function startWith(envFileContent) {
  const dir = mkdtempSync(path.join(tmpdir(), 'kc-env-'));
  const file = path.join(dir, '.env');
  writeFileSync(file, envFileContent);
  try {
    const result = spawnSync(
      process.execPath,
      ['--input-type=module', '-e', "const { env } = await import('./src/config/env.js'); console.log('ADMIN_ENABLED=' + env.ADMIN_ENABLED);"],
      {
        cwd: backendDir,
        // Minimal environment: nothing from the developer's shell or real .env leaks in.
        env: { PATH: process.env.PATH, SYSTEMROOT: process.env.SYSTEMROOT ?? '', DOTENV_CONFIG_PATH: file, DOTENV_CONFIG_QUIET: 'true' },
        encoding: 'utf8',
      }
    );
    return { code: result.status, output: result.stdout + result.stderr };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const set = (content, key, value) => content.replace(new RegExp(`^${key}=.*$`, 'm'), `${key}=${value}`);

describe('backend/.env.example', () => {
  it('starts as-is, with admin login disabled', () => {
    const { code, output } = startWith(example);
    expect(output).toContain('ADMIN_ENABLED=false');
    expect(code).toBe(0);
  });

  it('contains no real-looking secrets', () => {
    for (const key of ['ADMIN_USERNAME', 'ADMIN_PASSWORD', 'SESSION_SECRET', 'GROQ_API_KEY']) {
      expect(example).toMatch(new RegExp(`^${key}=\s*$`, 'm'));
    }
  });

  it('still refuses placeholders and incomplete admin settings', () => {
    let content = set(example, 'ADMIN_USERNAME', 'admin');
    expect(startWith(content).output).toContain('ADMIN_PASSWORD is required when any admin setting is set');

    content = set(content, 'ADMIN_PASSWORD', 'change-me-to-a-long-password');
    content = set(content, 'SESSION_SECRET', 'x'.repeat(40));
    const result = startWith(content);
    expect(result.code).toBe(1);
    expect(result.output).toContain('ADMIN_PASSWORD still contains a placeholder value');
  });
});
