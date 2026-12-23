# Changelog


## spreadsheet-i18n@0.4.2

[compare changes](https://github.com/NamesMT/spreadsheet-i18n--mono/compare/spreadsheet-i18n@0.4.1...spreadsheet-i18n@0.4.2)

### 🩹 Fixes

- **spreadsheet-i18n:** Stop nested sheet keys from changing Object.prototype ([a9276b8](https://github.com/NamesMT/spreadsheet-i18n--mono/commit/a9276b8))

### ❤️ Contributors

- Trung Dang ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n@0.4.1

[compare changes](https://github.com/NamesMT/spreadsheet-i18n--mono/compare/spreadsheet-i18n@0.4.0...spreadsheet-i18n@0.4.1)

### 🩹 Fixes

- **spreadsheet-i18n:** Retain zero and false when transforming records ([63c3948](https://github.com/NamesMT/spreadsheet-i18n--mono/commit/63c3948))
- **spreadsheet-i18n:** Read XLSX buffers without racing global filesystem setup ([c86c680](https://github.com/NamesMT/spreadsheet-i18n--mono/commit/c86c680))
- **spreadsheet-i18n:** Keep rows after a comment or cell with a literal double quote ([2c775b7](https://github.com/NamesMT/spreadsheet-i18n--mono/commit/2c775b7))
- Stop endless webpack watch rebuilds and rebuild when a sheet changes ([67ae01c](https://github.com/NamesMT/spreadsheet-i18n--mono/commit/67ae01c))

### ❤️ Contributors

- Trung Dang ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n@0.4.0

[compare changes](https://github.com/NamesMT/spreadsheet-i18n--mono/compare/spreadsheet-i18n@0.3.14...spreadsheet-i18n@0.4.0)

### 🚀 Enhancements

- Let conversions reject I/O failures and enable it for ssic ([080ad4c](https://github.com/NamesMT/spreadsheet-i18n--mono/commit/080ad4c))

### 🩹 Fixes

- ⚠️  Validate CLI options, guard release tags and upgrade to unplugin 3 with Nuxt 4 support ([80aad3b](https://github.com/NamesMT/spreadsheet-i18n--mono/commit/80aad3b))
- Build and validate all three npm tarballs before tagging releases ([7f3338f](https://github.com/NamesMT/spreadsheet-i18n--mono/commit/7f3338f))

#### ⚠️ Breaking Changes

- ⚠️  Validate CLI options, guard release tags and upgrade to unplugin 3 with Nuxt 4 support ([80aad3b](https://github.com/NamesMT/spreadsheet-i18n--mono/commit/80aad3b))

### ❤️ Contributors

- Trung Dang ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n@0.3.14

[compare changes](https://github.com/NamesMT/spreadsheet-i18n--mono/compare/spreadsheet-i18n@0.3.13...spreadsheet-i18n@0.3.14)

### 🩹 Fixes

- **spreadsheet-i18n:** Quote xlsx cells so multi-line comment rows are dropped whole ([106d92f](https://github.com/NamesMT/spreadsheet-i18n--mono/commit/106d92f))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n@0.3.13

[compare changes](https://github.com/NamesMT/spreadsheet-i18n--mono/compare/spreadsheet-i18n@0.3.12...spreadsheet-i18n@0.3.13)

### 🩹 Fixes

- **spreadsheet-i18n:** Filter comment rows with `\n` line endings ([6fcadff](https://github.com/NamesMT/spreadsheet-i18n--mono/commit/6fcadff))
- **spreadsheet-i18n:** Keep csv comment rows above the header from breaking parsing ([7a18dc9](https://github.com/NamesMT/spreadsheet-i18n--mono/commit/7a18dc9))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n@0.3.12

[compare changes](https://github.com/NamesMT/spreadsheet-i18n--mono/compare/spreadsheet-i18n@0.3.11...spreadsheet-i18n@0.3.12)

### 📖 Documentation

- **pkg:** Use canonical NamesMT repository URLs and add root npm metadata ([d185b25](https://github.com/NamesMT/spreadsheet-i18n--mono/commit/d185b25))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n@0.3.11

[compare changes](https://github.com/namesmt/spreadsheet-i18n--mono/compare/spreadsheet-i18n@0.3.10...spreadsheet-i18n@0.3.11)

### 🩹 Fixes

- **core:** Apply include/exclude filters consistently against the scan `cwd` ([f37caed](https://github.com/namesmt/spreadsheet-i18n--mono/commit/f37caed))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n@0.3.10

[compare changes](https://github.com/namesmt/spreadsheet-i18n--mono/compare/spreadsheet-i18n@0.3.9...spreadsheet-i18n@0.3.10)

### 📦 Build

- Migrate monorepo libs to tsdown 0.23 ([14deee7](https://github.com/namesmt/spreadsheet-i18n--mono/commit/14deee7))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n@0.3.9

[compare changes](https://github.com/namesmt/spreadsheet-i18n--mono/compare/spreadsheet-i18n@0.3.8...spreadsheet-i18n@0.3.9)

### 🏡 Chore

- **deps:** Upgrade minor and patch dependencies ([33084af](https://github.com/namesmt/spreadsheet-i18n--mono/commit/33084af))

### 🎨 Styles

- **spreadsheet-i18n:** Fix object literal indentation in core.ts ([ac8d522](https://github.com/namesmt/spreadsheet-i18n--mono/commit/ac8d522))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n-v0.3.8

[compare changes](https://github.com/namesmt/spreadsheet-i18n--mono/compare/spreadsheet-i18n-v0.3.7...spreadsheet-i18n-v0.3.8)

### 🩹 Fixes

- `@e965/xlsx` dep missing ([640a63f](https://github.com/namesmt/spreadsheet-i18n--mono/commit/640a63f))

### 🌊 Types

- Correction: `cwd` does not exists in `Options` ([f567e82](https://github.com/namesmt/spreadsheet-i18n--mono/commit/f567e82))
- Minor ([1e7eef3](https://github.com/namesmt/spreadsheet-i18n--mono/commit/1e7eef3))

### 🏡 Chore

- Repo cleanup, update deps ([54dd833](https://github.com/namesmt/spreadsheet-i18n--mono/commit/54dd833))
- Apply lint fixes ([577107b](https://github.com/namesmt/spreadsheet-i18n--mono/commit/577107b))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n-v0.3.7

[compare changes](https://github.com/namesmt/spreadsheet-i18n--mono/compare/spreadsheet-i18n-v0.3.6...spreadsheet-i18n-v0.3.7)

### 🩹 Fixes

- Csv file with multi-line values ([52c9563](https://github.com/namesmt/spreadsheet-i18n--mono/commit/52c9563))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n-v0.3.6

[compare changes](https://github.com/namesmt/spreadsheet-i18n--mono/compare/spreadsheet-i18n-v0.3.5...spreadsheet-i18n-v0.3.6)

### 🩹 Fixes

- Normalize to `\r\n` on read, add `complexXlsx` test ([178f87f](https://github.com/namesmt/spreadsheet-i18n--mono/commit/178f87f))

### 🏡 Chore

- Update deps ([eac58fa](https://github.com/namesmt/spreadsheet-i18n--mono/commit/eac58fa))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n-v0.3.5

[compare changes](https://github.com/namesmt/spreadsheet-i18n--mono/compare/spreadsheet-i18n-v0.3.4...spreadsheet-i18n-v0.3.5)

### 🩹 Fixes

- Build and test fixes ([5a681e8](https://github.com/namesmt/spreadsheet-i18n--mono/commit/5a681e8))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n-v0.3.4

[compare changes](https://github.com/namesmt/spreadsheet-i18n--mono/compare/spreadsheet-i18n-v0.3.3...spreadsheet-i18n-v0.3.4)

### 🩹 Fixes

- Xlsx reading and better parser logs ([497296f](https://github.com/namesmt/spreadsheet-i18n--mono/commit/497296f))

### 🏡 Chore

- Use standard `consola` instance instead, don't spam user's console in dev ([83955d2](https://github.com/namesmt/spreadsheet-i18n--mono/commit/83955d2))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n-v0.3.3

[compare changes](https://github.com/namesmt/spreadsheet-i18n--mono/compare/spreadsheet-i18n-v0.3.2...spreadsheet-i18n-v0.3.3)

### 🚀 Enhancements

- Add `filter` param for `processFileContent`, and fixes include not applied ([fffb77f](https://github.com/namesmt/spreadsheet-i18n--mono/commit/fffb77f))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n-v0.3.2

[compare changes](https://github.com/namesmt/spreadsheet-i18n--mono/compare/spreadsheet-i18n-v0.3.1...spreadsheet-i18n-v0.3.2)

### 🏡 Chore

- Apply lint fixes ([47151a2](https://github.com/namesmt/spreadsheet-i18n--mono/commit/47151a2))

### 🎨 Styles

- Cleaner `Generated` log messages ([aaa2746](https://github.com/namesmt/spreadsheet-i18n--mono/commit/aaa2746))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n-v0.3.1

[compare changes](https://github.com/namesmt/spreadsheet-i18n--mono/compare/spreadsheet-i18n-v0.3.0...spreadsheet-i18n-v0.3.1)

### 📖 Documentation

- **README:** Correct ODS format ([4af2c88](https://github.com/namesmt/spreadsheet-i18n--mono/commit/4af2c88))

### 🏡 Chore

- Update deps ([507d567](https://github.com/namesmt/spreadsheet-i18n--mono/commit/507d567))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n-v0.3.0

[compare changes](https://github.com/namesmt/spreadsheet-i18n--mono/compare/spreadsheet-i18n-v0.2.0...spreadsheet-i18n-v0.3.0)

### 💅 Refactors

- ⚠️  Majorly refactor the codebase, `preserveStructure` should work more intuitive when custom `cwd` is set ([d745b31](https://github.com/namesmt/spreadsheet-i18n--mono/commit/d745b31))

#### ⚠️ Breaking Changes

- ⚠️  Majorly refactor the codebase, `preserveStructure` should work more intuitive when custom `cwd` is set ([d745b31](https://github.com/namesmt/spreadsheet-i18n--mono/commit/d745b31))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n-v0.2.0

[compare changes](https://github.com/namesmt/spreadsheet-i18n--mono/compare/spreadsheet-i18n-v0.1.4...spreadsheet-i18n-v0.2.0)

### 💅 Refactors

- ⚠️  Rename `$JSON` => `$JII`, remove `__selectorKeys` in output, remove default extension for `$FILE` ([b461149](https://github.com/namesmt/spreadsheet-i18n--mono/commit/b461149))

#### ⚠️ Breaking Changes

- ⚠️  Rename `$JSON` => `$JII`, remove `__selectorKeys` in output, remove default extension for `$FILE` ([b461149](https://github.com/namesmt/spreadsheet-i18n--mono/commit/b461149))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n-v0.1.4

[compare changes](https://github.com/namesmt/spreadsheet-i18n--mono/compare/spreadsheet-i18n-v0.1.3...spreadsheet-i18n-v0.1.4)

### 🏡 Chore

- Move some deps out of devDep ([f8a65d3](https://github.com/namesmt/spreadsheet-i18n--mono/commit/f8a65d3))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n-v0.1.3

[compare changes](https://github.com/namesmt/spreadsheet-i18n--mono/compare/spreadsheet-i18n-v0.1.2...spreadsheet-i18n-v0.1.3)

### 🏡 Chore

- Minor update ([878ab5d](https://github.com/namesmt/spreadsheet-i18n--mono/commit/878ab5d))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n-v0.1.2

[compare changes](https://github.com/namesmt/spreadsheet-i18n--mono/compare/spreadsheet-i18n-v0.1.1...spreadsheet-i18n-v0.1.2)

### 🏡 Chore

- Minor renames and types adjust ([4161414](https://github.com/namesmt/spreadsheet-i18n--mono/commit/4161414))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n-v0.1.1

[compare changes](https://github.com/namesmt/spreadsheet-i18n--mono/compare/spreadsheet-i18n-v0.1.0...spreadsheet-i18n-v0.1.1)

### 📖 Documentation

- **README:** Update ([f41fe48](https://github.com/namesmt/spreadsheet-i18n--mono/commit/f41fe48))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## spreadsheet-i18n-v0.1.0

[compare changes](https://github.com/namesmt/spreadsheet-i18n--mono/compare/main...spreadsheet-i18n-v0.1.0)

### 🏡 Chore

- Init ([61ab58f](https://github.com/namesmt/spreadsheet-i18n--mono/commit/61ab58f))
- MVP for core lib ([fdffb6b](https://github.com/namesmt/spreadsheet-i18n--mono/commit/fdffb6b))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

