import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

test('missing snapshot input is a build failure, never a diff warning', t => {
  const dir = mkdtempSync(join(tmpdir(), 'empty-snapshot-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  // Allow the dependency check to pass without installing a kernel.
  symlinkSync('/bin/false', join(dir, 'mihomo'));
  const result = spawnSync('bash', ['build-rules.sh', 'check'], {
    env: { ...process.env, PATH: dir + ':' + process.env.PATH, SNAPSHOT_DIR: dir },
    encoding: 'utf8',
  });
  assert.match(result.stderr, /Crypto\.txt/);
  assert.equal(result.status, 40);
});
