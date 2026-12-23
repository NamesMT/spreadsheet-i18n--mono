import type { ScanResult } from 'spreadsheet-i18n'
import type { UnpluginFactory } from 'unplugin'
import type { Options } from './types'
import { resolve } from 'pathe'
import { defaultOptionsObject, processSheetFile, scanConvert } from 'spreadsheet-i18n'
import { createUnplugin } from 'unplugin'

export const unpluginFactory: UnpluginFactory<Options | undefined> = (options, { framework }) => {
  let cwd = resolve()
  let lastScan: ScanResult | undefined
  const seenSheets = new Set<string>()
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
      // Deleted sheets stay watched in case they return.
      // Fail only after the scan: losing its result would convert everything again, which restarts the build in watch mode.
      lastScan = await scanConvert({ ...options, failOnError: false }, cwd, lastScan)
      Object.keys(lastScan.sheets).forEach(sheet => seenSheets.add(sheet))
      // unplugin throws here for esbuild, which only watches files it resolved or loaded.
      if (framework !== 'esbuild')
        seenSheets.forEach(sheet => this.addWatchFile(sheet))

      const { errors } = lastScan
      if (options?.failOnError && errors.length > 0)
        throw errors.length === 1 ? errors[0] : new AggregateError(errors, errors.map(error => error.message).join('\n'))
    },
  }
}

export const unplugin = /* #__PURE__ */ createUnplugin(unpluginFactory)

export default unplugin
