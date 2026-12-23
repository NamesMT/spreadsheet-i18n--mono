import { transformToI18n } from '#src/index.js'
import { expect, it } from 'vitest'

it.each(['__proto__.polluted', 'a.__proto__.polluted', 'constructor.prototype.polluted'])('does not let the nested key %s reach Object.prototype', (KEY) => {
  const result = transformToI18n({ records: [{ KEY, en: 'yes' }, { KEY: 'a.b', en: 'kept' }], keyCol: 'KEY', valueCol: 'en', keyStyle: 'nested' })
  expect(({} as any).polluted).toBeUndefined()
  expect(result.a.b).toBe('kept')
})
