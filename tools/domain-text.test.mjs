import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const convert = input => spawnSync('python3', ['tools/domain-text.py'], {input, encoding:'utf8'});
test('preserve exact domains, suffixes and native text', () => {
  const result = convert('# comment\nDOMAIN,a.test\ndomain-suffix,b.test\n+.c.test\nd.test\n');
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'a.test\n+.b.test\n+.c.test\nd.test\n');
});
test('reject unsupported or malformed classical pairs', () => {
  for (const line of ['DOMAIN-KEYWORD,test', 'DOMAIN,', 'DOMAIN,a.test,DIRECT'])
    assert.notEqual(convert(line).status, 0);
});

test('merge local additions exactly once without masking a missing source', () => {
  const merge = input => spawnSync('python3', ['tools/domain-text.py', 'overrides/Porn-Site.list'], {input, encoding:'utf8'});
  const first = merge('+.test.invalid\n+.surrit.com\n');
  assert.equal(first.status, 0);
  assert.ok(first.stdout.includes('+.test.invalid\n'));
  assert.ok(first.stdout.includes('lk1.supremejav.com\n'));
  assert.equal(first.stdout.split('\n').filter(x => x === '+.surrit.com').length, 1);
  assert.equal(merge(first.stdout).stdout, first.stdout);
  assert.notEqual(merge('# empty\n').status, 0);
});
