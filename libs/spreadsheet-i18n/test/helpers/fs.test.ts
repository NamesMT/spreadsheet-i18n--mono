import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { readXlsxFile } from '#src/helpers/fs.js'
import { utils, write } from '@e965/xlsx'
import { expect, it } from 'vitest'

it('reads a workbook directly without global SheetJS filesystem setup', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sheet-i18n-'))
  try {
    const file = join(dir, 'messages.xlsx')
    const book = utils.book_new()
    utils.book_append_sheet(book, utils.aoa_to_sheet([['KEY', 'en'], ['count', 0], ['enabled', false]]))
    writeFileSync(file, write(book, { type: 'buffer', bookType: 'xlsx' }))
    const text = readXlsxFile(file)
    expect(text).toContain('"count"\x1E"0"')
    expect(text).toContain('"enabled"\x1E"FALSE"')
  }
  finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
