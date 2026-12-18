<div align="center">

<h1>Spreadsheet Command-Line Internationalization Tool</h1>

<h3>Easily convert CSV/XLSX/ODS to JSON from your terminal</h3>

</div>

# ssic ![TypeScript heart icon](https://img.shields.io/badge/♡-%23007ACC.svg?logo=typescript&logoColor=white)

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![Codecov][codecov-src]][codecov-href]
[![Bundlejs][bundlejs-src]][bundlejs-href]
[![TypeDoc][TypeDoc-src]][TypeDoc-href]

* [ssic ](#ssic-)
  * [Overview](#overview)
  * [Features](#features)
  * [Usage](#usage)
  * [License](#license)

## Overview

**ssic** is a command-line wrapper for [**`spreadsheet-i18n`**](https://github.com/NamesMT/spreadsheet-i18n--mono/blob/main/libs/spreadsheet-i18n) which contains the magics that enables i18n workflows with spreadsheets.

## Features

+ Supports CSV, TSV, DSV, Excel/Spreadsheets (XLS[XMB], [F]ODS), powered by [SheetJS](https://sheetjs.com/) and [papaparse](https://www.papaparse.com/)
+ File-to-file convert: `en.csv -> en.json`
+ File-to-multiple convert: `i18n.csv -> en.json, vi.json, fr.json,...`
+ Output merging: `i18n_a.csv + i18n_b.csv -> en.json`
+ Preserve structure: `a/i18n.csv -> a/en.json | a/i18n/en.json | a/i18n_en.json`
+ File generation: `i18n_files.csv -> cloud_en.json, cloud_fr.json, template_en.html, template_fr.html`
+ And more!

## Usage

```sh
npx ssic -i locales/i18nSheet.csv -o dist/locales/

# To see all options:
npx ssic --help
```

Use `--localesMatcher "^en$"` for a bare pattern or `--localesMatcher "/^EN$/i"` for a case-insensitive match. Choose `--keyStyle flat` or `--keyStyle nested`. With `--outDir`, use `--preserveStructure parent`, `nested`, or `prefixed` to keep source directories. `true` means `parent` and `false` flattens the output.

The CLI requests `failOnError` from the converter so scan, input and output errors stop the command with a nonzero exit status. This requires a version of `spreadsheet-i18n` that supports the option. A scan with no matches still succeeds.

## License

[![License][license-src]][license-href]

<!-- Badges -->

[npm-version-src]: https://img.shields.io/npm/v/ssic?labelColor=18181B&color=F0DB4F
[npm-version-href]: https://npmjs.com/package/ssic
[npm-downloads-src]: https://img.shields.io/npm/dm/ssic?labelColor=18181B&color=F0DB4F
[npm-downloads-href]: https://npmjs.com/package/ssic
[codecov-src]: https://img.shields.io/codecov/c/gh/namesmt/spreadsheet-i18n--mono/main?labelColor=18181B&color=F0DB4F&flag=ssic
[codecov-href]: https://codecov.io/gh/namesmt/spreadsheet-i18n--mono
[license-src]: https://img.shields.io/github/license/NamesMT/spreadsheet-i18n--mono.svg?labelColor=18181B&color=F0DB4F
[license-href]: https://github.com/NamesMT/spreadsheet-i18n--mono/blob/main/LICENSE
[bundlejs-src]: https://img.shields.io/bundlejs/size/ssic?labelColor=18181B&color=F0DB4F
[bundlejs-href]: https://bundlejs.com/?q=ssic
[jsDocs-src]: https://img.shields.io/badge/Check_out-jsDocs.io---?labelColor=18181B&color=F0DB4F
[jsDocs-href]: https://www.jsdocs.io/package/ssic
[TypeDoc-src]: https://img.shields.io/badge/Check_out-TypeDoc---?labelColor=18181B&color=F0DB4F
[TypeDoc-href]: https://namesmt.github.io/ssic/
