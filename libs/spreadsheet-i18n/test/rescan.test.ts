import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { scanConvert } from '#src/core.js'
import { join } from 'pathe'
import { afterEach, beforeEach, expect, it } from 'vitest'

let dir: string
let sheet: string
let output: string
const past = new Date(1000)

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'sheet-rescan-'))
  sheet = join(dir, 'i18n.csv')
  output = join(dir, 'en.json')
  writeFileSync(sheet, 'KEY,en\na,A\n')
})
afterEach(() => rmSync(dir, { recursive: true, force: true }))

it('reports the matched sheets and written outputs', async () => {
  const result = await scanConvert({}, dir)
  expect(Object.keys(result.sheets)).toEqual([sheet])
  expect(result.outputs).toEqual([output])
  expect(await scanConvert({ include: 'none.csv' }, dir)).toEqual({ sheets: {}, outputs: [], failed: {}, errors: [] })
})

it('writes nothing when no sheet changed since the previous scan', async () => {
  const first = await scanConvert({}, dir)
  utimesSync(output, past, past)
  expect(await scanConvert({}, dir, first)).toBe(first)
  expect(statSync(output).mtimeMs).toBe(past.getTime())

  await scanConvert({}, dir)
  expect(statSync(output).mtimeMs).not.toBe(past.getTime())
})

it('converts again after an edit, a new sheet, a removed sheet or a deleted output', async () => {
  let last = await scanConvert({}, dir)

  writeFileSync(sheet, 'KEY,en\na,Edited\n')
  last = await scanConvert({}, dir, last)
  expect(JSON.parse(readFileSync(output, 'utf8'))).toEqual({ a: 'Edited' })

  const added = join(dir, 'i18n.tsv')
  writeFileSync(added, 'KEY\tfr\na\tB\n')
  last = await scanConvert({}, dir, last)
  expect(last.outputs).toContain(join(dir, 'fr.json'))

  rmSync(added)
  last = await scanConvert({}, dir, last)
  expect(Object.keys(last.sheets)).toEqual([sheet])

  rmSync(output)
  await scanConvert({}, dir, last)
  expect(existsSync(output)).toBe(true)
})

it('retries an unreadable sheet on the next scan, without writing while it stays unreadable', async () => {
  const later = join(dir, 'i18n.tsv')
  writeFileSync(later, 'KEY\ten\na\tfrom tsv\nb\tB\n')
  writeFileSync(sheet, 'KEY,en\na,A\nc,C\n')
  let last = await scanConvert({}, dir)
  const complete = readFileSync(output, 'utf8')

  writeFileSync(sheet, 'KEY,en\na,A\nc,Edited\n')
  chmodSync(sheet, 0)
  last = await scanConvert({}, dir, last)
  expect(readFileSync(output, 'utf8')).toBe(complete)

  utimesSync(output, past, past)
  last = await scanConvert({}, dir, last)
  last = await scanConvert({}, dir, last)
  expect(statSync(output).mtimeMs).toBe(past.getTime())

  chmodSync(sheet, 0o644)
  last = await scanConvert({}, dir, last)
  const converted = JSON.parse(readFileSync(output, 'utf8'))
  await scanConvert({}, dir)
  // Recovery gives the same result as a full conversion, also for keys both sheets set.
  expect(converted).toEqual({ ...JSON.parse(readFileSync(output, 'utf8')), c: 'Edited' })
  expect(await scanConvert({}, dir, last)).toBe(last)
})

it('retries only the output that could not be written', async () => {
  writeFileSync(sheet, 'KEY,en,fr\na,A,A\n')
  const readOnly = join(dir, 'fr.json')
  let last = await scanConvert({}, dir)
  writeFileSync(sheet, 'KEY,en,fr\na,Edited,Edited\n')
  chmodSync(readOnly, 0o444)
  last = await scanConvert({}, dir, last)
  expect(JSON.parse(readFileSync(output, 'utf8'))).toEqual({ a: 'Edited' })

  utimesSync(output, past, past)
  last = await scanConvert({}, dir, last)
  expect(statSync(output).mtimeMs).toBe(past.getTime())

  chmodSync(readOnly, 0o644)
  last = await scanConvert({}, dir, last)
  expect(JSON.parse(readFileSync(readOnly, 'utf8'))).toEqual({ a: 'Edited' })
  expect(await scanConvert({}, dir, last)).toBe(last)
})
