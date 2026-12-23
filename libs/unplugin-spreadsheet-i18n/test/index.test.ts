import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build, createServer } from 'vite'
import { expect, it } from 'vitest'
import spreadsheet from '../src/vite'

it('converts a sheet relative to the Vite project root on build', async () => {
  const root = mkdtempSync(join(tmpdir(), 'sheet-vite-'))
  try {
    writeFileSync(join(root, 'index.html'), '<title>Fixture</title>')
    writeFileSync(join(root, 'messages.csv'), 'KEY,en\ngreeting,Hello\n')
    const outDir = join(root, 'translations')
    await build({
      root,
      configFile: false,
      logLevel: 'silent',
      plugins: [spreadsheet({ include: '**/messages.csv', outDir })],
      build: { write: false },
    })
    expect(JSON.parse(readFileSync(join(outDir, 'en.json'), 'utf8'))).toEqual({ greeting: 'Hello' })
  }
  finally {
    rmSync(root, { recursive: true, force: true })
  }
})

it('includes the core fixes made in this workspace', async () => {
  const root = mkdtempSync(join(tmpdir(), 'sheet-core-'))
  try {
    writeFileSync(join(root, 'index.html'), '<title>Fixture</title>')
    writeFileSync(join(root, 'i18n.csv'), 'KEY,en\na,A\n// 5" screen\nb,B\n')
    await build({ root, configFile: false, logLevel: 'silent', plugins: [spreadsheet()], build: { write: false } })
    expect(JSON.parse(readFileSync(join(root, 'en.json'), 'utf8'))).toEqual({ a: 'A', b: 'B' })
  }
  finally {
    rmSync(root, { recursive: true, force: true })
  }
})

it.each([
  { include: undefined, file: 'i18n.csv', ignored: 'other.csv' },
  { include: '*.csv', file: 'messages.csv', ignored: 'excluded.csv' },
  { include: [], file: undefined, ignored: 'i18n.csv' },
  { include: 'messages.csv', file: 'messages.csv', ignored: 'other.csv' },
  { include: /^messages\.csv$/, file: 'messages.csv', ignored: 'other.csv' },
  { include: ['*.csv', /^messages/], file: 'messages.csv', ignored: 'other.csv' },
])('uses the build filters for hot updates with include=$include', async ({ include, file, ignored }) => {
  const root = mkdtempSync(join(tmpdir(), 'sheet-hmr-'))
  const outDir = join(root, 'out')
  const plugin = spreadsheet({ include, exclude: /^excluded\.csv$/, outDir })
  const server = await createServer({
    root,
    configFile: false,
    logLevel: 'silent',
    plugins: [plugin],
    server: { middlewareMode: true, watch: null, hmr: false },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const hook = [plugin].flat()[0].handleHotUpdate
    if (typeof hook !== 'function')
      throw new Error('Expected a hot update hook')
    const hotUpdate: OmitThisParameter<typeof hook> = hook
    const update = async (name: string) => {
      const path = join(root, name)
      const content = 'KEY,en\ngreeting,Updated\n'
      writeFileSync(path, content)
      await hotUpdate({ file: path, timestamp: Date.now(), modules: [], read: () => content, server })
    }
    const output = join(outDir, 'en.json')
    await update(ignored)
    expect(existsSync(output)).toBe(false)
    if (!file)
      return
    await update(file)
    expect(JSON.parse(readFileSync(output, 'utf8'))).toEqual({ greeting: 'Updated' })
  }
  finally {
    await server.close()
    rmSync(root, { recursive: true, force: true })
  }
})
