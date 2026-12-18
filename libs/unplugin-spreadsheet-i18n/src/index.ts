import type { UnpluginFactory } from 'unplugin'
import type { Options } from './types'
import { resolve } from 'pathe'
import { defaultOptionsObject, processSheetFile, scanConvert } from 'spreadsheet-i18n'
import { createUnplugin } from 'unplugin'

export const unpluginFactory: UnpluginFactory<Options | undefined> = (options) => {
  let cwd = resolve()
  // A direct processSheetFile call accepts any file by default. Use the scan
  // default here and let the converter resolve patterns against Vite's root.
  const include = options?.include ?? defaultOptionsObject.include

  return {
    name: 'unplugin-spreadsheet-i18n',
    enforce: 'pre',
    vite: {
      async configResolved(config) {
        cwd = resolve(config.root)
      },
      async handleHotUpdate({ file }) {
        if (include === '' || (Array.isArray(include) && !include.length))
          return
        await processSheetFile({
          filePath: file,
          options: { ...options, include },
          cwd,
        })
      },
    },
    async buildStart() {
      await scanConvert(options, cwd)
    },
  }
}

export const unplugin = /* #__PURE__ */ createUnplugin(unpluginFactory)

export default unplugin
