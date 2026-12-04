#!/usr/bin/env node
/** Optimize a GLB with gltf-transform. Optional --mobile enables mesh simplification. */
import { access, stat } from 'node:fs/promises';
import { resolve, extname, basename } from 'node:path';
import { spawn } from 'node:child_process';

const args = process.argv.slice(2);
if (args.includes('--catalog')) {
  const { readdir } = await import('node:fs/promises');
  const directory = resolve('public/models');
  const files = (await readdir(directory)).filter((name) => name.endsWith('.glb') && !name.endsWith('.mobile.glb'));
  for (const name of files) {
    const input = resolve(directory, name);
    const output = resolve(directory, `${basename(name, extname(name))}.mobile.glb`);
    const childArgs = [input, output, '--mobile', '--codec=meshopt', '--texture=webp'];
    await new Promise((ok, fail) => {
      const child = spawn(process.execPath, [resolve('scripts/optimize-model.mjs'), ...childArgs], { stdio: 'inherit' });
      child.on('error', fail);
      child.on('close', (code) => code === 0 ? ok() : fail(new Error(`Failed mobile optimization for ${name}`)));
    });
  }
  process.exit(0);
}
const inputArg = args[0], outputArg = args[1];
const mobile = args.includes('--mobile');
const codec = args.find((arg) => arg.startsWith('--codec='))?.split('=')[1] ?? 'meshopt';
const texture = args.find((arg) => arg.startsWith('--texture='))?.split('=')[1] ?? 'webp';
if (!inputArg || !outputArg || extname(inputArg).toLowerCase() !== '.glb' || extname(outputArg).toLowerCase() !== '.glb' || !['meshopt','draco'].includes(codec) || !['webp','ktx2','none'].includes(texture)) {
  console.error('Usage: node scripts/optimize-model.mjs input.glb output.glb [--mobile] [--codec=meshopt|draco] [--texture=webp|ktx2|none]'); process.exit(2);
}
const input = resolve(inputArg), output = resolve(outputArg);
const command = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const run = (cliArgs) => new Promise((resolvePromise, reject) => {
  const child = spawn(command, ['--no-install', 'gltf-transform', ...cliArgs], { stdio: 'inherit' });
  child.on('error', reject); child.on('close', (code) => code === 0 ? resolvePromise() : reject(new Error(`gltf-transform ${cliArgs[0]} failed (${code}). Install @gltf-transform/cli and the KTX-Software CLI when using KTX2.`)));
});
try {
  await access(input); const before = (await stat(input)).size;
  const optimizeArgs = ['optimize', input, output, '--compress', codec];
  if (texture !== 'none') optimizeArgs.push('--texture-compress', texture);
  if (mobile) optimizeArgs.push('--simplify-ratio', '0.4', '--simplify-error', '0.001');
  await run(optimizeArgs);
  const after = (await stat(output)).size;
  console.log(`${mobile ? 'Mobile ' : ''}optimized ${input} -> ${output}`);
  console.log(`Size: ${(before / 1024 / 1024).toFixed(2)} MB -> ${(after / 1024 / 1024).toFixed(2)} MB (${(100 - after / before * 100).toFixed(1)}% change)`);
} catch (error) { console.error(error.message); process.exitCode = 1; }
