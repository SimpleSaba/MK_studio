// Writes public/licenses.txt: the licence of every library and font that visitors download.
// The build strips these notices from the code, but the licences ask to keep them. Runs before every build.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'

const { dependencies } = JSON.parse(readFileSync('package.json', 'utf8'))
const names = [...Object.keys(dependencies).filter((n) => n !== 'server-only'), 'scheduler']
const parts = ['Third-party software and fonts used on this website.\nThe design, texts, photos and logo of the website are not covered by these licences.']

for (const name of names) {
  const dir = `node_modules/${name}`
  if (!existsSync(dir)) throw new Error(`Not installed: ${name}`)
  const pkg = JSON.parse(readFileSync(`${dir}/package.json`, 'utf8'))
  const file = readdirSync(dir).find((f) => /^licen[cs]e/i.test(f))
  let text = file && readFileSync(`${dir}/${file}`, 'utf8').trim()
  if (name.includes('gsap')) text = 'Copyright 2008-2026, GreenSock. All rights reserved.\nSubject to the terms at https://gsap.com/standard-license'
  if (!text) throw new Error(`No licence file found for ${name}`)
  parts.push(`${name} ${pkg.version} (${pkg.license})\n\n${text}`)
}
parts.push(`MK Georgian Caps, a modified version of Noto Sans Georgian\n\n${readFileSync('src/app/fonts/mk-georgian-caps-LICENSE.txt', 'utf8').trim()}`)

writeFileSync('public/licenses.txt', parts.join(`\n\n${'='.repeat(72)}\n\n`) + '\n')
console.log(`licenses.txt: ${parts.length - 1} notices`)
