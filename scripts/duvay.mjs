// Builds the DuVay files the pages load, from the pinned source in vendor/duvay.
import { mkdir, rm, writeFile } from 'node:fs/promises';

const out = 'client/shared/assets/duvay';
const core = ['base', 'btn', 'app-bar', 'main', 'textarea', 'text-field', 'list', 'list-item'];
const copies = ['w-empty', 'w-empty-state', 'w-snackbar'];
const modules = [
    ...core.map((name) => `vendor/duvay/src/components/${name}.js`),
    ...copies.map((tag) => `ui/${tag}/${tag}.js`),
];
const styles = ['vendor/duvay/src/duvay.css', ...copies.map((tag) => `ui/${tag}/${tag}.css`)];

await mkdir(out, { recursive: true });
await build('duvay.min.js', modules.map((path) => `import '../${path}';`), 'js');
await build('duvay.min.css', styles.map((path) => `@import '../${path}';`), 'css');

async function build(name, lines, kind) {
    const entry = `scripts/.entry.${kind}`;
    await writeFile(entry, lines.join('\n'));
    const result = await Bun.build({ entrypoints: [entry], minify: true, target: 'browser', format: 'esm' });
    await rm(entry);
    if (!result.success) throw new AggregateError(result.logs, `${name} did not build`);
    await Bun.write(`${out}/${name}`, result.outputs[0]);
}
