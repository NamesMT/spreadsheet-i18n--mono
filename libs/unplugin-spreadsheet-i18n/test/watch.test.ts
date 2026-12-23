import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { context } from 'esbuild'
import { watch } from 'rollup'
import { build } from 'vite'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import webpack from 'webpack'
import esbuildPlugin from '../src/esbuild'
import rollupPlugin from '../src/rollup'
import vitePlugin from '../src/vite'
import webpackPlugin from '../src/webpack'

const IDLE = 1000
const BROKEN_WORKBOOK = 'PK\x03\x04broken'
let root: string
let builds: number
let starts: number
let errors: Error[]
let failOnError: boolean
let stop: () => unknown

function options() {
  return { include: /\.(csv|xlsx)$/, xlsx: true, outDir: join(root, 'src'), failOnError }
}
function json() {
  return JSON.parse(readFileSync(join(root, 'src/en.json'), 'utf8'))
}
function built() {
  builds++
}
function onEvent(event: { code: string, error?: Error }) {
  if (event.code === 'START')
    starts++
  if (event.error)
    errors.push(event.error)
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'sheet-watch-'))
  mkdirSync(join(root, 'src'))
  mkdirSync(join(root, 'sheets'))
  // Both sheets set `shared`, so every conversion rewrites the merged file twice with different content.
  writeFileSync(join(root, 'sheets/a.csv'), 'KEY,en\nshared,from a\na,A\n')
  writeFileSync(join(root, 'sheets/b.csv'), 'KEY,en\nshared,from b\nb,B\n')
  writeFileSync(join(root, 'src/index.js'), 'import en from "./en.json"\nconsole.log(en)\n')
  vi.spyOn(process, 'cwd').mockReturnValue(root)
  builds = 0
  starts = 0
  errors = []
  failOnError = false
})

afterEach(async () => {
  await stop?.()
  vi.restoreAllMocks()
  rmSync(root, { recursive: true, force: true })
})

const watchers: Record<string, () => Promise<() => unknown>> = {
  webpack: async () => {
    const compiler = webpack({
      context: root,
      mode: 'development',
      entry: join(root, 'src/index.js'),
      output: { path: join(root, 'dist') },
      plugins: [webpackPlugin(options())],
    })
    compiler.hooks.done.tap('count', built)
    const watching = compiler.watch({ aggregateTimeout: 20 }, () => {})
    return () => new Promise(resolve => watching!.close(resolve))
  },
  vite: async () => {
    const watcher = await build({
      root,
      configFile: false,
      logLevel: 'silent',
      plugins: [vitePlugin(options()), { name: 'count', closeBundle: built }],
      build: { watch: {}, rollupOptions: { input: join(root, 'src/index.js') } },
    })
    if (!('close' in watcher))
      throw new Error('Expected a watcher')
    watcher.on('event', onEvent)
    return () => watcher.close()
  },
  rollup: async () => {
    const watcher = watch({
      input: join(root, 'src/index.js'),
      output: { dir: join(root, 'dist') },
      plugins: [rollupPlugin(options()), {
        name: 'json',
        transform: (code, id) => id.endsWith('.json') ? `export default ${code}` : undefined,
      }],
    })
    watcher.on('event', (event) => {
      onEvent(event as Parameters<typeof onEvent>[0])
      if (event.code === 'BUNDLE_END') {
        built()
        void event.result.close()
      }
    })
    return () => watcher.close()
  },
}

it.each(Object.keys(watchers))('%s watch settles, then rebuilds after a sheet edit', async (name) => {
  stop = await watchers[name]()
  await vi.waitFor(() => expect(builds).toBeGreaterThan(0), 10000)
  await sleep(IDLE)
  const settled = builds
  await sleep(IDLE)
  expect(builds).toBe(settled)
  expect(settled).toBeLessThanOrEqual(5)
  expect(json()).toEqual({ shared: 'from b', a: 'A', b: 'B' })

  writeFileSync(join(root, 'sheets/a.csv'), 'KEY,en\nshared,from a\na,Edited\n')
  await vi.waitFor(() => expect(json()).toEqual({ shared: 'from b', a: 'Edited', b: 'B' }), 10000)
  await sleep(IDLE)
  const rebuilt = builds
  expect(rebuilt).toBeGreaterThan(settled)
  await sleep(IDLE)
  expect(builds).toBe(rebuilt)
}, 30000)

it.each(Object.keys(watchers))('%s watch picks up a sheet that was deleted and created again', async (name) => {
  stop = await watchers[name]()
  await vi.waitFor(() => expect(builds).toBeGreaterThan(0), 10000)
  await sleep(IDLE)
  const before = builds
  rmSync(join(root, 'sheets/a.csv'))
  await vi.waitFor(() => expect(builds).toBeGreaterThan(before), 10000)
  await sleep(IDLE)
  const settled = builds
  await sleep(IDLE)
  expect(builds).toBe(settled)

  writeFileSync(join(root, 'sheets/a.csv'), 'KEY,en\na,Again\n')
  await vi.waitFor(() => expect(json()).toMatchObject({ a: 'Again', b: 'B' }), 10000)
}, 40000)

it.each(['vite', 'rollup'])('%s watch with failOnError settles on a failing sheet and recovers', async (name) => {
  failOnError = true
  // The workbook reader also accepts CSV text.
  const sheet = join(root, 'sheets/c.xlsx')
  writeFileSync(sheet, 'KEY,en\nc,C\n')
  stop = await watchers[name]()
  await vi.waitFor(() => expect(builds).toBeGreaterThan(0), 10000)
  await sleep(IDLE)

  writeFileSync(sheet, BROKEN_WORKBOOK)
  await vi.waitFor(() => expect(errors.length).toBeGreaterThan(0), 10000)
  await sleep(IDLE)
  const settled = starts
  await sleep(IDLE)
  expect(starts).toBe(settled)
  expect(errors.at(-1)!.message).toContain('c.xlsx')

  writeFileSync(sheet, 'KEY,en\nc,Fixed\n')
  await vi.waitFor(() => expect(json()).toMatchObject({ c: 'Fixed', shared: 'from b' }), 10000)
}, 40000)

it.each(['vite', 'rollup'])('%s watch with failOnError recovers when the first build failed', async (name) => {
  failOnError = true
  const sheet = join(root, 'sheets/c.xlsx')
  writeFileSync(sheet, BROKEN_WORKBOOK)
  stop = await watchers[name]()
  await sleep(IDLE * 2)
  writeFileSync(sheet, 'KEY,en\nc,Fixed\n')
  await vi.waitFor(() => expect(json()).toMatchObject({ c: 'Fixed', shared: 'from b' }), 10000)
}, 40000)

it('failOnError names every failing sheet and keeps the causes', async () => {
  chmodSync(join(root, 'sheets/a.csv'), 0)
  const run = () => build({
    root,
    configFile: false,
    logLevel: 'silent',
    plugins: [vitePlugin({ ...options(), failOnError: true })],
    build: { write: false, rollupOptions: { input: join(root, 'src/index.js') } },
  })
  const text = (error: any): string => `${error?.message} ${error?.code} ${error?.cause ? text(error.cause) : ''} ${(error?.errors ?? []).map(text).join(' ')}`
  const one = await run().then(() => '', text)
  expect(one).toContain('a.csv')
  expect(one).toContain('EACCES')

  chmodSync(join(root, 'sheets/b.csv'), 0)
  const both = await run().then(() => '', text)
  expect(both).toContain('a.csv')
  expect(both).toContain('b.csv')

  // Not retryable, but still fatal.
  const wrongType = join(root, 'sheets/notes.txt')
  writeFileSync(wrongType, '')
  await expect(build({
    root,
    configFile: false,
    logLevel: 'silent',
    plugins: [vitePlugin({ include: /notes\.txt$/, failOnError: true })],
    build: { write: false, rollupOptions: { input: join(root, 'src/index.js') } },
  })).rejects.toThrow('Unexpected extension')
})

it('webpack watch does not loop while a sheet and an output keep failing', async () => {
  writeFileSync(join(root, 'sheets/a.csv'), 'KEY,en,fr\nshared,from a,a\na,A,A\n')
  writeFileSync(join(root, 'src/fr.json'), '{}')
  chmodSync(join(root, 'src/fr.json'), 0o444)
  writeFileSync(join(root, 'sheets/c.csv'), 'KEY,en\nc,C\n')
  chmodSync(join(root, 'sheets/c.csv'), 0)
  stop = await watchers.webpack()
  await vi.waitFor(() => expect(builds).toBeGreaterThan(0), 10000)
  await sleep(IDLE)
  const settled = builds
  await sleep(IDLE)
  expect(builds).toBe(settled)
  expect(settled).toBeLessThanOrEqual(5)
}, 30000)

it('esbuild converts on every build and restores a deleted output', async () => {
  const build = await context({
    entryPoints: [join(root, 'src/index.js')],
    bundle: true,
    write: false,
    plugins: [esbuildPlugin(options())],
  })
  stop = () => build.dispose()
  await build.rebuild()
  expect(json()).toMatchObject({ a: 'A', b: 'B' })
  rmSync(join(root, 'src/en.json'))
  await build.rebuild()
  expect(existsSync(join(root, 'src/en.json'))).toBe(true)
})
