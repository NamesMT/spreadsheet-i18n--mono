import type { Options } from '#src/types.js'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { processSheetContent, scanConvert } from '#src/core.js'
import { utils, write } from '@e965/xlsx'
import { describe, expect, it } from 'vitest'

function convert(fileContent: string, options?: Options) {
  const { i18nOutputs } = processSheetContent({ fileContent, filePath: 'i18n.csv', options })
  return Object.fromEntries(i18nOutputs.map(({ locale, data }) => [locale, data]))
}

async function convertFile(name: string, content: string | Uint8Array, options?: Options) {
  const dir = mkdtempSync(join(tmpdir(), 'sheet-comments-'))
  try {
    writeFileSync(join(dir, name), content)
    await scanConvert({ include: name, ...options }, dir)
    const output = join(dir, 'en.json')
    return existsSync(output) ? JSON.parse(readFileSync(output, 'utf8')) : undefined
  }
  finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

const abc = { a: 'A', b: 'B', c: 'C' }

describe.each([['\\n', '\n'], ['\\r\\n', '\r\n']])('comment rows with %s endings', (_, eol) => {
  const lines = (...rows: string[]) => rows.join(eol)

  it.each([
    ['a lone quote', '// 5" screen note'],
    ['a lone quote in a later cell', '// note,5" screen'],
    ['a cell that opens a quote and never closes it', '// note,"unclosed'],
    ['a malformed quoted comment', '"// 5" screen'],
    ['balanced quotes', '// see "this", "that"'],
    ['a quoted multi-line cell', `// note,"one${eol}two ""x"", y${eol}// three"`],
    ['a quoted multi-line comment', `"// one${eol}two ""x"""`],
  ])('keeps the rows around %s', (_, comment) => {
    expect(convert(lines('KEY,en', 'a,A', comment, 'b,B', 'c,C'))).toEqual({ en: abc })
    expect(convert(lines('KEY,en', 'a,A', comment, '"b","B"', '"c","C"'))).toEqual({ en: abc })
    expect(convert(lines(comment, 'KEY,en', 'a,A', 'b,B', 'c,C'))).toEqual({ en: abc })
    expect(convert(lines('KEY,en', 'a,A', 'b,B', 'c,C', comment))).toEqual({ en: abc })
    expect(convert(lines('KEY,en', 'a,A', 'b,B', 'c,C', comment, ''))).toEqual({ en: abc })
  })

  it('drops a comment after a cell with a literal quote', () => {
    expect(convert(lines('KEY,en,vi', 'a,5" screen,x', '// note,leak,leak', 'b,B,y')))
      .toEqual({ en: { a: '5" screen', b: 'B' }, vi: { a: 'x', b: 'y' } })
  })

  it('keeps comment-like lines inside a quoted cell', () => {
    const cell = `one${eol}// two "x", y${eol}${eol}// three`
    expect(convert(lines('KEY,en', `a,"${cell.replaceAll('"', '""')}"`, '// 5" note', 'b,B')))
      .toEqual({ en: { a: cell, b: 'B' } })
  })

  it('keeps comment-like lines inside a cell with unescaped quotes', () => {
    expect(convert(lines('KEY,en', `a,"say "hi" now${eol}// two"`, '// note', 'b,B')))
      .toEqual({ en: { a: `say "hi" now${eol}// two`, b: 'B' } })
  })

  it.each([
    ['tab', '\t', undefined],
    ['semicolon', ';', undefined],
    ['configured tab', '\t', '\t'],
    ['configured multi-character', '::', '::'],
  ])('uses the %s delimiter to find quoted cells', (_, d, delimiter) => {
    const cell = `x${eol}// y`
    // `,"` is plain text unless the comma is the delimiter.
    expect(convert(lines(`// 5" note`, `KEY${d}en`, `a${d}say,"hi`, `// note${d}leak`, `b${d}"${cell}"`, `// last "`), { delimiter }))
      .toEqual({ en: { a: 'say,"hi', b: cell } })
  })

  it.each([
    ['#', '# 5" note'],
    ['--', '-- 5" note'],
    [['#', ';;'], ';; 5" note'],
  ])('supports the custom prefix %j', (comments, comment) => {
    expect(convert(lines(comment, 'KEY,en', 'a,A', comment, '//x,X', 'b,B'), { comments }))
      .toEqual({ en: { 'a': 'A', '//x': 'X', 'b': 'B' } })
  })

  it('reads a file with a BOM before a first-row comment', async () => {
    expect(await convertFile('i18n.csv', `\uFEFF${lines('// 5" note', 'KEY,en', 'a,A', 'b,B', 'c,C')}`)).toEqual(abc)
  })
})

it('keeps XLSX rows after comments with quotes', async () => {
  const cell = 'one\n// two "x"\nthree'
  const book = utils.book_new()
  utils.book_append_sheet(book, utils.aoa_to_sheet([
    ['KEY', 'en'],
    ['// 5" first\n// more', 'leak'],
    ['a', cell],
    ['// middle "', '5" leak'],
    ['b', '5" screen'],
    ['// last "'],
  ]))
  expect(await convertFile('i18n.xlsx', write(book, { type: 'buffer', bookType: 'xlsx' }), { xlsx: true }))
    .toEqual({ a: cell, b: '5" screen' })
})
