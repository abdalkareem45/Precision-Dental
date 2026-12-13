import { appendFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const testFiles = process.argv.slice(2);

if (testFiles.length === 0) {
  throw new Error('Provide at least one browser test file.');
}

const result = spawnSync(process.execPath, ['--test', '--test-concurrency=1', ...testFiles], {
  encoding: 'utf8',
  maxBuffer: 32 * 1024 * 1024,
});

if (result.stdout) process.stdout.write(result.stdout);
if (result.stderr) process.stderr.write(result.stderr);
if (result.error) process.stderr.write(`${result.error.message}\n`);

if (result.status !== 0) {
  const details = `${result.stdout ?? ''}${result.stderr ?? ''}`.slice(-12_000);
  const escaped = details
    .replaceAll('%', '%25')
    .replaceAll('\r', '%0D')
    .replaceAll('\n', '%0A')
    .replaceAll('::', '%3A%3A');
  const testFile = testFiles[0].replaceAll('\\', '/');
  process.stdout.write(`::error file=${testFile},line=1,title=Browser test failure::${escaped}\n`);

  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Browser test failure: ${testFile}\n\n\`\`\`text\n${details}\n\`\`\`\n`);
  }

  process.exitCode = result.status ?? 1;
}