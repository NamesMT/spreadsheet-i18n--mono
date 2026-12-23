import type { FilterPattern, Options, ProcessedSheetData, ScanResult, SpecialFileProcessedOutput } from './types'
import { existsSync } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createFilter } from '@rollup/pluginutils'
import { consola } from 'consola'
import { defu } from 'defu'
import { isAbsolute, parse, relative, resolve } from 'pathe'
import { glob } from 'tinyglobby'
import {
  outputFile,
  outputWriteMerge,
  readCsvFile,
  readXlsxFile,
} from './helpers/fs'
import {
  filterCommentRows,
  filterRowsWithEmptyKeys,
  generateStandardI18nOutputs,
  normalizePatterns,
  parseCsvData,
  processFileKeys,
  processJiiKeys,
} from './helpers/utils'

// Internal type for options after defaults have been applied.
export type ResolvedOptions = Options & Required<Pick<Options, 'include'
  | 'keyStyle'
  | 'keyColumn'
  | 'localesMatcher'
  | 'comments'
  | 'xlsx'
  | 'mergeOutput'
  | 'preserveStructure'
  | 'replacePunctuationSpace'
  | 'jiiProcessor'
  | 'jiiProcessorClean'
  | 'fileProcessor'
  | 'fileProcessorClean'>>

export const defaultOptionsObject: Partial<Options> & Pick<ResolvedOptions, 'include'
  | 'keyStyle'
  | 'keyColumn'
  | 'localesMatcher'
  | 'comments'
  | 'xlsx'
  | 'mergeOutput'
  | 'preserveStructure'
  | 'replacePunctuationSpace'
  | 'jiiProcessor'
  | 'jiiProcessorClean'
  | 'fileProcessor'
  | 'fileProcessorClean'> = {
  include: /(?:[/\\]|^)i18n\.[cdt]sv$/,
  exclude: undefined,
  outDir: undefined,
  keyStyle: 'flat',
  keyColumn: 'KEY',
  valueColumn: undefined,
  localesMatcher: /^\w{2}(?:-\w{2,4})?$/,
  comments: '//',
  xlsx: false,
  mergeOutput: true,
  preserveStructure: false,
  replacePunctuationSpace: true,
  jiiProcessor: false,
  jiiProcessorClean: true,
  fileProcessor: false,
  fileProcessorClean: true,
  delimiter: undefined,
}

interface ProcessSheetContentParams {
  fileContent: string
  filePath: string
  options?: Options
  cwd?: string
}

export function processSheetContent({
  fileContent,
  filePath,
  options,
  cwd,
}: ProcessSheetContentParams): {
  i18nOutputs: ProcessedSheetData[]
  specialOutputs: SpecialFileProcessedOutput[]
} {
  const resolvedOptions = defu(options, defaultOptionsObject) as ResolvedOptions
  const parsedPath = parse(filePath)

  const csvStringAfterComments = filterCommentRows({ csvString: fileContent, commentsConfig: resolvedOptions.comments, delimiter: resolvedOptions.delimiter })
  const { data: parsedRows, meta: parseMeta } = parseCsvData({ csvString: csvStringAfterComments, delimiter: resolvedOptions.delimiter, logName: filePath })

  const detectedLocales = (parseMeta?.fields || []).filter((field: string) => field.match(resolvedOptions.localesMatcher))

  const { filteredRows: rowsAfterEmptyKeyFilter } = filterRowsWithEmptyKeys({
    dataRows: parsedRows,
    keyColumn: resolvedOptions.keyColumn,
    logName: filePath,
  })

  let dataForStandardProcessing = [...rowsAfterEmptyKeyFilter]
  const allSpecialOutputs: SpecialFileProcessedOutput[] = []

  if (resolvedOptions.jiiProcessor) {
    const { remainingRows, outputs } = processJiiKeys({
      dataRows: dataForStandardProcessing,
      filePath,
      resolvedOptions,
      locales: detectedLocales,
      cwd,
    })
    if (resolvedOptions.jiiProcessorClean) {
      dataForStandardProcessing = remainingRows
    }
    allSpecialOutputs.push(...outputs)
  }

  if (resolvedOptions.fileProcessor) {
    const { remainingRows, outputs } = processFileKeys({
      dataRows: dataForStandardProcessing,
      filePath,
      resolvedOptions,
      locales: detectedLocales,
      cwd,
    })
    if (resolvedOptions.fileProcessorClean) {
      dataForStandardProcessing = remainingRows
    }
    allSpecialOutputs.push(...outputs)
  }

  const standardI18nOutputs = generateStandardI18nOutputs({
    dataRows: dataForStandardProcessing,
    resolvedOptions,
    detectedLocales,
    parsedPath,
    filePath,
    cwd,
  })

  return { i18nOutputs: standardI18nOutputs, specialOutputs: allSpecialOutputs }
}

type SheetFileFilter = (filePath: string) => boolean

/**
 * Builds the single include/exclude filter shared by `scanConvert` and `processSheetFile`.
 *
 * It fixes the otherwise inconsistent semantics of `@rollup/pluginutils`' `createFilter`:
 * - string glob patterns are resolved against `cwd` instead of `process.cwd()`,
 * - RegExp patterns are tested against the path relative to `cwd`, which is what
 *   `scanConvert` uses when it filters its glob results.
 *
 * `include` globs and RegExps are combined with AND semantics, matching
 * `scanConvert`'s documented behaviour (scan by glob, then apply RegExp filters).
 */
function createSheetFilter(
  include: FilterPattern | undefined,
  exclude: FilterPattern | undefined,
  cwd: string,
): SheetFileFilter {
  const { globs: includeGlobs, regexps: includeRegexps } = normalizePatterns(include)
  const { globs: excludeGlobs, regexps: excludeRegexps } = normalizePatterns(exclude)

  const includeGlobFilter = createFilter(includeGlobs, undefined, { resolve: cwd })
  const excludeGlobFilter = createFilter(undefined, excludeGlobs, { resolve: cwd })

  const testRegexps = (regexps: RegExp[], relativeFilePath: string): boolean =>
    regexps.some((re) => {
      re.lastIndex = 0
      return re.test(relativeFilePath)
    })

  return (filePath) => {
    if (typeof filePath !== 'string' || filePath.includes('\0'))
      return false

    const absoluteFilePath = isAbsolute(filePath) ? filePath : resolve(cwd, filePath)
    const relativeFilePath = relative(cwd, absoluteFilePath)

    if (includeGlobs.length > 0 && !includeGlobFilter(absoluteFilePath))
      return false
    if (includeRegexps.length > 0 && !testRegexps(includeRegexps, relativeFilePath))
      return false

    if (excludeGlobs.length > 0 && !excludeGlobFilter(absoluteFilePath))
      return false
    if (excludeRegexps.length > 0 && testRegexps(excludeRegexps, relativeFilePath))
      return false

    return true
  }
}

interface ProcessSheetFileParams {
  filePath: string
  options?: Options
  /**
   * Optionally from `include`, `exclude`, a pre-created filter function can be passed in.
   *
   * A `@rollup/pluginutils` `createFilter` result is also accepted.
   */
  filter?: SheetFileFilter
  cwd?: string
}

/** Converts one sheet and returns the absolute paths of the files written. */
export async function processSheetFile(params: ProcessSheetFileParams): Promise<string[]> {
  return (await convertSheet(params)).written
}

interface ConvertSheetResult {
  written: string[]
  /** Outputs that could not be written, or an empty list if the sheet could not be read. */
  failed?: string[]
  errors: Error[]
}

/** Converts one sheet. With `onlyOutputs`, no other output is written. */
async function convertSheet({
  filePath,
  options,
  filter,
  cwd,
  onlyOutputs,
}: ProcessSheetFileParams & { onlyOutputs?: string[] }): Promise<ConvertSheetResult> {
  cwd = cwd ? resolve(cwd) : resolve()
  const resolvedOptions = defu(options, defaultOptionsObject) as ResolvedOptions

  filter ??= createSheetFilter(options?.include, options?.exclude, cwd)

  if (!filter(filePath)) {
    consola.debug(`[sheetI18n] Skipping: ${relative(cwd, filePath)}`)
    return { written: [], errors: [] }
  }

  const parsedPath = parse(filePath)
  consola.info(`[sheetI18n] Processing: ${relative(cwd, filePath)}`)

  const extension = parsedPath.ext.toLowerCase()
  const isText = ['.csv', '.dsv', '.tsv'].includes(extension)
  const isSpreadsheet = ['.xls', '.xlsx', '.xlsm', '.xlsb', '.ods', '.fods'].includes(extension)
  if (!isText && !(isSpreadsheet && resolvedOptions.xlsx)) {
    const hint = isSpreadsheet ? '. XLSX processing is not enabled. Set `xlsx: true` in options.' : ''
    const message = `[sheetI18n] Unexpected extension: ${filePath}${hint}`
    if (resolvedOptions.failOnError)
      throw new Error(message)
    consola.error(message)
    return { written: [], errors: [new Error(message)] }
  }

  let fileContentString: string
  try {
    fileContentString = isText
      ? await readCsvFile(filePath, resolvedOptions.delimiter)
      : readXlsxFile(filePath)
  }
  catch (error: any) {
    if (resolvedOptions.failOnError)
      throw error
    const message = `[sheetI18n] Error reading file ${filePath}: ${error.message}`
    consola.error(message)
    return { written: [], failed: [], errors: [new Error(message, { cause: error })] }
  }

  const { i18nOutputs, specialOutputs } = processSheetContent({
    fileContent: fileContentString,
    filePath,
    options: resolvedOptions,
    cwd,
  })

  const written: string[] = []
  const failed: string[] = []
  const errors: Error[] = []
  const isSkipped = (outputPath: string) => onlyOutputs && !onlyOutputs.includes(outputPath)
  for (const { outputPath, data } of i18nOutputs) {
    if (isSkipped(outputPath))
      continue
    if (!data || Object.keys(data).length === 0) {
      consola.warn(`[sheetI18n] Empty content for ${outputPath}. Skipping file write.`)
      continue
    }
    try {
      const fileData = JSON.stringify(data, null, 2)
      if (resolvedOptions.mergeOutput) {
        await outputWriteMerge(outputPath, fileData, { encoding: 'utf8', mergeContent: 'json' })
      }
      else {
        await outputFile(outputPath, fileData, { encoding: 'utf8' })
      }
      written.push(outputPath)
      consola.info(`[sheetI18n] Generated: ${relative(resolvedOptions.outDir ?? cwd, outputPath)}`)
    }
    catch (error: any) {
      if (resolvedOptions.failOnError)
        throw error
      failed.push(outputPath)
      const message = `[sheetI18n] Error writing JSON output to ${outputPath}: ${error.message}`
      errors.push(new Error(`${message} (from ${filePath})`, { cause: error }))
      consola.error(message)
    }
  }

  for (const { outputPath, content, type } of specialOutputs) {
    if (isSkipped(outputPath))
      continue
    try {
      const fileData: string = type === 'json' ? JSON.stringify(content, null, 2) : content as string
      await outputFile(outputPath, fileData, { encoding: 'utf8' })
      written.push(outputPath)
      consola.info(`[sheetI18n] Generated (special): ${relative(resolvedOptions.outDir ?? cwd, outputPath)}`)
    }
    catch (error: any) {
      if (resolvedOptions.failOnError)
        throw error
      failed.push(outputPath)
      const message = `[sheetI18n] Error writing special output to ${outputPath}: ${error.message}`
      errors.push(new Error(`${message} (from ${filePath})`, { cause: error }))
      consola.error(message)
    }
  }

  return { written, failed: failed.length > 0 ? failed : undefined, errors }
}

async function fingerprintSheets(files: string[]): Promise<ScanResult['sheets']> {
  return Object.fromEntries(await Promise.all(files.map(async (file) => {
    const stats = await stat(file).catch(() => undefined)
    return [file, stats ? `${stats.mtimeMs}:${stats.size}` : '']
  })))
}

function isUpToDate(previous: ScanResult, sheets: ScanResult['sheets']): boolean {
  const files = Object.keys(sheets)
  return files.length === Object.keys(previous.sheets).length
    && files.every(file => sheets[file] === previous.sheets[file])
    && previous.outputs.every(output => existsSync(output))
}

/**
 * Scans a directory for files matching include/exclude patterns and processes them.
 *
 * @param options Options for processing, including include/exclude patterns.
 * @param cwd Sets the working directory for the scan and processing.
 * @param previous The result of an earlier scan with the same options. If no sheet changed since and its outputs still
 * exist, nothing is written: in watch mode, rewriting an imported output would start the next build. Only what failed is
 * retried, and everything is converted again once some of it works.
 *
 * Note: this is slightly breaking with old `unplugin-sheet-i18n`, in which all files would always be scanned then filters applied,
 * now, if you specify some glob patterns, the initial scan will use those patterns, then regexp filters is applied afterwards.
 */
export async function scanConvert(options?: Options, cwd?: string, previous?: ScanResult): Promise<ScanResult> {
  cwd = cwd ? resolve(cwd) : resolve()
  const resolvedOptions = defu(options, defaultOptionsObject) as ResolvedOptions

  consola.info(`[sheetI18n] Scanning directory: ${cwd}`)
  consola.debug(`[sheetI18n] Resolved options for scan: ${JSON.stringify(resolvedOptions, null, 2)}`)

  const { globs: includeGlobs, regexps: includeRegexps } = normalizePatterns(resolvedOptions.include)
  const { globs: excludeGlobs } = normalizePatterns(resolvedOptions.exclude)

  if (includeGlobs.length === 0 && includeRegexps.length === 0) {
    // This case implies that the default include regex was overridden with an empty pattern.
    consola.warn('[sheetI18n] No include patterns specified (neither globs nor RegExps). Nothing to process.')
    return { sheets: {}, outputs: [], failed: {}, errors: [] }
  }

  // Build the filter once, with `cwd` as the resolution base, and reuse it both for
  // pre-filtering the glob results and inside `processSheetFile`, so the two steps
  // can never disagree about which files match.
  const filter = createSheetFilter(resolvedOptions.include, resolvedOptions.exclude, cwd)

  // Determine the globs to search. If no includeGlobs are provided, search all files ('**/*')
  // so that includeRegexps can be applied later. excludeGlobs will always be used by tinyglobby.
  const globsToSearch = includeGlobs.length > 0 ? includeGlobs : ['**/*']

  let files: string[] = []
  try {
    files = await glob(globsToSearch, {
      cwd,
      ignore: excludeGlobs,
      absolute: true,
      dot: true,
      onlyFiles: true,
    })
    consola.debug(`[sheetI18n] Files after globbing (${globsToSearch.join(', ')} in ${cwd}): ${JSON.stringify(files)}`)
  }
  catch (error: any) {
    if (resolvedOptions.failOnError)
      throw error
    const message = `[sheetI18n] Error during globbing: ${error.message}`
    consola.error(message)
    return { sheets: {}, outputs: [], failed: {}, errors: [new Error(message, { cause: error })] } // Stop if globbing fails
  }

  const filteredFiles = files.filter(filter)

  if (filteredFiles.length === 0) {
    consola.info('[sheetI18n] No files matched the specified patterns after all filters.')
    return { sheets: {}, outputs: [], failed: {}, errors: [] }
  }

  // Taken before reading, so an edit made during the conversion counts as a change next time.
  const sheets = await fingerprintSheets(filteredFiles)
  if (previous && isUpToDate(previous, sheets)) {
    let recovered = false
    for (const [filePath, onlyOutputs] of Object.entries(previous.failed)) {
      const { written, failed } = await convertSheet({ filePath, options: resolvedOptions, cwd, filter, onlyOutputs })
      recovered ||= written.length > 0 || !failed
    }
    if (!recovered) {
      consola.debug('[sheetI18n] No sheet changed since the previous scan.')
      return previous
    }
  }

  consola.info(`[sheetI18n] Found ${filteredFiles.length} files to process.`)

  const outputs = new Set<string>()
  const failures: ScanResult['failed'] = {}
  const allErrors: Error[] = []
  for (const filePath of filteredFiles) {
    // processSheetFile expects absolute paths for filePath, and cwd for relative logging
    const { written, failed, errors } = await convertSheet({ filePath, options: resolvedOptions, cwd, filter })
    allErrors.push(...errors)
    written.forEach(output => outputs.add(output))
    if (failed)
      failures[filePath] = failed
  }

  consola.info('[sheetI18n] Scan and convert finished.')
  return { sheets, outputs: [...outputs], failed: failures, errors: allErrors }
}
