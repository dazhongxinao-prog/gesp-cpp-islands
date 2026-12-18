// Compiled into a classic Blob worker. Only this worker sees the preloaded assets.
import { BrowserClangRuntime, createBrowserWasiHost, extractCompilerDiagnostics } from '@wasm-idle/llvm-core/clang'
import { WASI } from '@bjorn3/browser_wasi_shim'
import { decompress } from 'fzstd'

const MiB = 1024 * 1024
const args = [
  '-std=c++11', '-pedantic-errors', '-O0', '-ferror-limit', '4',
  '-fgnuc-version=4.2.1', '-target-feature', '+exception-handling',
  '-exception-model=wasm', '-mllvm', '-wasm-enable-eh',
  '-mllvm', '-wasm-use-legacy-eh=false', '-fcxx-exceptions', '-fexceptions'
]
class ClassroomClang extends BrowserClangRuntime {
  run(module, out, ...argv) {
    if (argv[0] === 'wasm-ld') {
      argv.splice(argv.indexOf('-lc'), 0, '-lc-printscan-long-double')
      argv.push('-lunwind')
    }
    return super.run(module, out, ...argv)
  }
}

// The runtime needs URL-shaped cache keys. Resolve them only against the bundled object,
// never against the network. The library caches the decoded modules in this worker.
async function localAsset(url) {
  const encoded = ASSETS[url.pathname]
  if (typeof encoded !== 'string') throw new Error('找不到离线编译器资源。')
  const compressed = Uint8Array.fromBase64 ? Uint8Array.fromBase64(encoded)
    : Uint8Array.from(atob(encoded), ch => ch.charCodeAt(0))
  return new Response(decompress(compressed))
}

const translations = [
  [/expected ';'/, '这里可能少了英文分号 ;。也看看上一行末尾。'],
  [/expected '\)'/, '请检查左右小括号是否配对。'],
  [/expected '\}'/, '请检查代码块的花括号是否成对。'],
  [/expected '\]'/, '请检查数组下标的方括号。'],
  [/expected expression/, '这里缺少一个值或表达式。检查运算符两边。'],
  [/expected unqualified-id/, '这里应有一个名字。检查变量名、括号和前一条语句。'],
  [/undeclared identifier '(cin|cout|endl|string|vector|sort|max|min)'/, '检查头文件和 std:: 前缀，例如 std::cout。'],
  [/undeclared identifier/, '这个名字还没有声明。检查拼写、大小写和变量的作用域。'],
  [/unknown type name/, '编译器不认识这个类型。检查拼写和需要的头文件。'],
  [/file not found/, '找不到头文件。请使用标准 C++ 头文件并检查拼写。'],
  [/variable length array/, 'C++11 要求普通数组长度在编译时就确定。请用常量指定长度。'],
  [/missing terminating/, '检查字符串或字符两边的英文引号是否成对。'],
  [/redefinition|redeclaration/, '这个名字重复定义了。检查是否多写了一次类型。'],
  [/non-ASCII|unexpected character|invalid character/, '检查中文标点，把代码里的标点换成英文半角。'],
  [/(?:undefined symbol|entry symbol).*main/, '找不到入口函数，请写 int main()。'],
  [/undefined symbol/, '请检查函数有没有定义，函数名和参数类型是否一致。'],
  [/invalid operands|invalid argument type/, '这两种类型无法这样运算。检查变量类型和运算符。'],
  [/no matching function/, '函数的参数个数或类型不匹配。'],
  [/initial memory|maximum memory|out of memory/, '内存不足。请减小数组或程序占用。']
]
function compilerError(raw, error) {
  const diagnostics = extractCompilerDiagnostics(raw)
  const first = diagnostics.find(d => d.fileName?.endsWith('main.cpp') && d.severity === 'error')
    || diagnostics.find(d => d.severity === 'error')
  const text = raw.replace(/\x1b\[[0-9;]*m/g, '').trim() || error.message || ''
  const where = first && first.fileName?.endsWith('main.cpp')
    ? '第 ' + first.lineNumber + ' 行' + (first.columnNumber ? '，第 ' + first.columnNumber + ' 列' : '') : ''
  const tip = translations.find(([re]) => re.test(first?.message || text))?.[1]
  return ['编译未通过' + (where ? ' · ' + where : ''), tip, text.slice(0, 1800)].filter(Boolean).join('\n')
}

async function compile(code) {
  let raw = ''
  try {
    const runtime = new ClassroomClang({
      runtimeBaseUrl: 'https://offline.invalid/', manifest: ASSETS.manifest, fetchImpl: localAsset,
      stdin: () => '', progress: () => {}, log: false,
      stdout: s => {
        if (raw.length >= 65536) throw new Error('编译信息过长。')
        raw += s
      }
    })
    await runtime.ready
    postMessage({stage:'compile'})
    const { wasm } = await runtime.compileArtifact(code, {
      language: 'CPP', fileName: 'main.cpp', compileArgs: args, maxWasmMemoryBytes: 64 * MiB
    })
    return wasm
  } catch (e) {
    if (e instanceof WebAssembly.CompileError)
      throw new Error('当前浏览器不支持编译器需要的 WebAssembly 指令，请使用新版 Chrome 或 Edge。')
    throw new Error(compilerError(raw,e))
  }
}

// Expose only the WASI routines imported by the program. The filesystem is a fresh
// in-memory tree, never mapped to the machine. Bound output before the shim copies it.
function importsFor(module, wasi) {
  let bytesLeft = 65536, pathCallsLeft = 128
  const imports = Object.create(null)
  for (const item of WebAssembly.Module.imports(module)) {
    const { module: src, name, kind } = item
    if (src !== 'wasi_snapshot_preview1' || kind !== 'function' ||
        !Object.hasOwn(wasi.wasiImport, name) || name.startsWith('sock_'))
      throw new Error('只能使用本地沙盒内的标准输入、输出和临时文件。')
    const call = wasi.wasiImport[name]
    imports[name] = (...argv) => {
      const [fd, pos, count] = argv
      if (name.startsWith('path_') && --pathCallsLeft < 0)
        throw new Error('临时文件操作过多。')
      if (name === 'fd_write' || name === 'fd_pwrite' || name === 'fd_read' || name === 'fd_pread') {
        if (count < 0 || count > 1024) throw new Error('一次读写的数据块太多。')
        if (name.endsWith('write')) {
          const view = new DataView(wasi.inst.exports.memory.buffer)
          for (let i=0; i<count; ++i) bytesLeft -= view.getUint32(pos + 8*i + 4, true)
          if (bytesLeft < 0) throw new Error('输出超过 64 KiB。请检查循环有没有停下，或减少打印次数。')
        }
      }
      if (name === 'fd_allocate' || name === 'fd_filestat_set_size' || name === 'fd_renumber' ||
          (name === 'fd_seek' && (pos < -65536n || pos > 65536n)) ||
          (name === 'fd_pwrite' && (argv[3] < 0n || argv[3] > 65536n)) ||
          (name === 'fd_write' && wasi.fds[fd]?.file_pos > 65536n))
        throw new Error('临时文件操作超出沙盒限制。')
      return call(...argv)
    }
  }
  return {wasi_snapshot_preview1: imports}
}

async function execute(module,input) {
  let read = false
  const host = createBrowserWasiHost({stdin: () => {
    if (read) return null
    read = true
    return input
  }})
  const env = new WASI(host.args, host.envEntries, host.fds, {debug:false})
  const instance = await WebAssembly.instantiate(module, importsFor(module,env))
  try {
    const code = env.start(instance)
    if (code !== 0) throw new Error('程序返回了 ' + code + '。完成时请返回 0。')
    return host.stdout.getText()
  } catch (error) {
    if (error instanceof RangeError || /call stack/i.test(error.message))
      throw new Error('栈空间不足。请检查递归是否停止，或减小局部数组。')
    if (error instanceof WebAssembly.RuntimeError) {
      if (/zero|remainder/i.test(error.message)) throw new Error('除数不能是 0，请检查 / 和 % 右边的数。')
      if (/bounds|memory/i.test(error.message)) throw new Error('内存访问出错，请检查数组下标、指针和内存用量。')
      throw new Error('程序异常停止。请检查数组、指针和运算。\n' + error.message)
    }
    if (typeof WebAssembly.Exception === 'function' && error instanceof WebAssembly.Exception)
      throw new Error('抛出的异常没有被捕获，请检查 catch 接收的类型。')
    throw error
  }
}

self.onmessage = async ({data:{code,inputs}}) => {
  let running = 0
  try {
    const program = await compile(code)
    for (const input of inputs) {
      postMessage({stage:'run', index:++running})
      postMessage({stage:'output', text:await execute(program,input)})
    }
    postMessage({stage:'done'})
  } catch (error) {
    const prefix = running ? '第 ' + running + ' 组运行出错\n' : ''
    postMessage({stage:'error', text:prefix + String(error.message || error).slice(0,2300)})
  }
}
