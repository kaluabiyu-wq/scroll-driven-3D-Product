#!/usr/bin/env node
import { readdir } from 'node:fs/promises';
import { resolve, dirname, basename, extname } from 'node:path';
import { spawn } from 'node:child_process';
const directory = resolve('public/models');
const files = (await readdir(directory)).filter((name) => name.endsWith('.glb') && !name.endsWith('.mobile.glb'));
for (const name of files) {
  const input = resolve(directory, name);
  const output = resolve(directory, `${basename(name, extname(name))}.mobile.glb`);
  await new Promise((ok, fail) => {
    const child = spawn(process.execPath, ['scripts/optimize-model.mjs', input, output, '--mobile', '--codec=meshopt', '--texture=webp'], { stdio: 'inherit' });
    child.on('error', fail); child.on('close', (code) => code === 0 ? ok() : fail(new Error(`Failed mobile optimization for ${name}`)));
  });
}
