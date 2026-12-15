// An optional offline distribution. Keep the normal Vite build split and cacheable.
import { build } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const { output } = await build({
  configFile: false,
  root: 'src',
  publicDir: '../public',
  base: './',
  build: {
    write: false,
    assetsInlineLimit: 100000,
    modulePreload: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})
const css = output.find((item) => item.fileName.endsWith('.css')).source
const js = output.find((item) => item.type === 'chunk').code
const template = output.find((item) => item.fileName === 'index.html').source
let html = template
  .replace(/<link rel="preload".*?>/g, '')
  .replace(/<link rel="stylesheet".*?>/, () => '<style>' + css + '</style>')
  .replace(
    /<script type="module".*?<\/script>/,
    () => '<script type="module">' + js.replaceAll('</script', '<\\/script') + '</script>',
  )

async function inline(file, mime) {
  const content = await readFile('public/' + file)
  html = html
    .replaceAll('../' + file, './' + file)
    .replaceAll('./' + file, 'data:' + mime + ';base64,' + content.toString('base64'))
}
for (const image of ['clash', 'logo', 'roster', 'rivals', 'legends', 'champions', 'guardians'])
  await inline('art/' + image + '.webp', 'image/webp')
await inline('flake.svg', 'image/svg+xml')
for (const name of ['three', 'peerjs', 'barlow', 'bangers', 'barlow-condensed']) {
  const file = 'licenses/' + name + '.txt'
  html = html.replaceAll('href="./' + file + '"', 'download="' + name + '-license.txt" href="./' + file + '"')
  await inline(file, 'text/plain')
}
if (
  html.includes('.data:image') ||
  html.includes('assets/') ||
  html.includes('./art/') ||
  !html.includes('<style>')
)
  throw new Error('Unresolved standalone assets')
await mkdir('release', { recursive: true })
await writeFile('release/Seasons-Beatings.html', html)
