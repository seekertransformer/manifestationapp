import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const files = ['index.html', 'src/app.js', 'src/generator.js', 'src/styles.css'];

await mkdir('dist/src', { recursive: true });

for (const file of files) {
  const contents = await readFile(file, 'utf8');
  if (!contents.trim()) {
    throw new Error(`${file} is empty`);
  }
  const target = join('dist', file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, contents);
}

console.log(`Built ${files.length} files into dist/`);
