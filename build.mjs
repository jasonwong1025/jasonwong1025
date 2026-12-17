import { renderProjects } from './scripts/render-projects.mjs';
import { context, build } from 'esbuild';
import { copyFile, mkdir } from 'node:fs/promises';

await renderProjects();

const fonts = [
  ['@fontsource-variable/manrope', 'manrope-latin-wght-normal'],
  [
    '@fontsource-variable/cormorant-garamond',
    'cormorant-garamond-latin-wght-normal',
    'cormorant-garamond-latin-wght-italic',
  ],
];
await mkdir('docs/bundle', { recursive: true });
await copyFile('node_modules/three/LICENSE', 'docs/bundle/three-license.txt');
await mkdir('docs/media/fonts', { recursive: true });
for (const [pkg, ...faces] of fonts) {
  const dest = 'docs/media/fonts/';
  await copyFile('node_modules/' + pkg + '/LICENSE', dest + pkg.split('/')[1] + '-license.txt');
  for (const face of faces) {
    await copyFile('node_modules/' + pkg + '/files/' + face + '.woff2', dest + face + '.woff2');
  }
}
const options = {
  entryPoints: ['src/main.js', 'src/orrery.js', 'src/project.js'],
  outdir: 'docs/bundle',
  bundle: true,
  external: ['./orrery.js'],
  target: 'es2020',
  format: 'esm',
  minify: true,
  legalComments: 'linked',
  logLevel: 'info',
};
if (process.argv.includes('--serve')) {
  const ctx = await context(options);
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: 'docs', host: '127.0.0.1', port: 4173 });
  console.log('Portfolio at http://127.0.0.1:' + port);
} else await build(options);
