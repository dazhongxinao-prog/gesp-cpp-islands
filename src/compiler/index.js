import assets from './assets.generated.js'
import workerSource from './worker.generated.js'

let compiler = null
let idleTimer, stopJob
const KiB = 1024

function shutdown() {
  clearTimeout(idleTimer)
  compiler?.terminate()
  compiler = null
}
function createWorker() {
  const script = new Blob(['const ASSETS=', assets, ';\n',workerSource], {type:'text/javascript'})
  const url = URL.createObjectURL(script)
  try { return new Worker(url) }
  finally { URL.revokeObjectURL(url) }
}

export function stopCpp() {
  if (stopJob) stopJob()
  else shutdown()
}

/**
 * Compile one C++11 translation unit and execute a fresh WASI instance for each input.
 * A failure never discards earlier successful outputs. Treat all returned text as plain text.
 */
export async function runCpp(code, inputs = [''], onStatus = () => {}) {
  const fail = error => ({outputs:[],error})
  if (stopJob) return fail('上一次运行还没结束，请稍等。')
  if (typeof code !== 'string' || !code.trim()) return fail('先写一段 C++ 代码吧。')
  if (typeof Worker !== 'function' || typeof WebAssembly !== 'object')
    return fail('需要支持 WebAssembly 的浏览器，请使用新版 Chrome 或 Edge。')
  const size = text => text.length > 64*KiB ? Infinity : new TextEncoder().encode(text).length
  if (size(code) > 64*KiB) return fail('代码超过了 64 KiB，请缩短程序。')
  if (!Array.isArray(inputs) || inputs.length < 1 || inputs.length > 32)
    return fail('每次运行需提供 1 到 32 组输入。')
  if (inputs.some(input => typeof input !== 'string' || size(input) > 64*KiB))
    return fail('每组输入应为 64 KiB 以内的文本。')

  clearTimeout(idleTimer)
  return new Promise(resolve => {
    let timer
    const outputs = []
    const finish = (error, discard=false) => {
      clearTimeout(timer)
      stopJob = null
      if (compiler) compiler.onmessage = compiler.onerror = compiler.onmessageerror = null
      if (discard) shutdown()
      else idleTimer = setTimeout(shutdown, 90000)
      resolve(error ? {outputs,error} : {outputs})
    }
    stopJob = () => finish('已停止运行。',true)
    const status = text => {
      try { onStatus(text) } catch { /* UI updates cannot block the watchdog. */ }
    }
    const arm = (ms,message) => {
      clearTimeout(timer)
      timer = setTimeout(() => finish(message,true),ms)
    }
    try {
      const cold = !compiler
      if (cold) compiler = createWorker()
      compiler.onerror = compiler.onmessageerror = () =>
        finish('离线编译器启动失败，请使用新版 Chrome 或 Edge 打开完整版。',true)
      compiler.onmessage = ({data:{stage,index,text}}) => {
        if (stage === 'compile') {
          status('正在编译 C++11…')
        } else if (stage === 'run') {
          arm(2000,'第 ' + index + ' 组运行超时。请检查循环能否结束，或减少重复计算。')
          status('正在运行第 ' + index + ' / ' + inputs.length + ' 组…')
        } else if (stage === 'output') {
          outputs.push(text)
        } else if (stage === 'error') {
          finish(text)
        } else if (stage === 'done') {
          finish()
        }
      }
      arm(30000,'编译超时。请检查代码是否过长，或稍后重试。')
      compiler.postMessage({code,inputs})
      status(cold ? '正在启动离线编译器…' : '正在准备编译…')
    } catch {
      finish('浏览器未能创建离线编译环境，请使用新版 Chrome 或 Edge。',true)
    }
  })
}
