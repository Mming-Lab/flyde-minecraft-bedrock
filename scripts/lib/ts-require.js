'use strict'

/**
 * require('./foo.ts') を可能にする require フック。
 *
 * require した時点の副作用としてフックを登録する（関数 export は持たない）。
 * Node 26 のネイティブ型ストリップは使えない：
 *   - @flyde/core の ESM ビルドがディレクトリ import を含み ERR_UNSUPPORTED_DIR_IMPORT
 *   - _catalog.ts の JSON import が with { type: 'json' } を要求して ERR_IMPORT_ATTRIBUTE_MISSING
 * そのため既存の typescript devDependency で CommonJS にトランスパイルして読み込む。
 */

const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')

const REPO_ROOT = path.resolve(__dirname, '..', '..')

if (!require.extensions['.ts']) {
  const tsconfig = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tsconfig.json'), 'utf8'))
  const baseOptions = tsconfig.compilerOptions ?? {}

  require.extensions['.ts'] = (mod, filename) => {
    const source = fs.readFileSync(filename, 'utf8')
    const { outputText } = ts.transpileModule(source, {
      compilerOptions: {
        ...baseOptions,
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        // 型解決はしない（transpileOnly 相当）ので lib/types 指定は不要
        types: undefined,
        lib: undefined,
      },
      fileName: filename,
    })
    mod._compile(outputText, filename)
  }
}
