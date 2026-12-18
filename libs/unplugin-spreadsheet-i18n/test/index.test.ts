import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build } from 'vite'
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
