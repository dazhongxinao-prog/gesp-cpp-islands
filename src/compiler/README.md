# 离线 C++11 引擎

游戏直接打包 `index.js` 和两个 `*.generated.js`。这三份文件都要保留。正常启动、根目录打包和测试均无需下载额外的编译工具。第三方许可和修改说明见 [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt)，完整内容也打包在 Worker 源码中。

`await runCpp(code, inputs, onStatus)` 编译一次，每个输入单独实例化 WASI 程序。返回的 `outputs` 只含已经成功结束的各组标准输出。编译失败、超时、手动停止或非零返回值会额外返回 `error`。请把所有输出和错误作为纯文本显示。可用 `stopCpp()` 取消当前任务或释放缓存。空闲 90 秒后自动释放。

引擎需要支持 WebAssembly SIMD 和标准异常处理的现代浏览器，建议使用新版 Chrome 或 Edge。目标是 32 位 wasm32-wasi，使用 libc++。指针和 long 的宽度、随机数序列等实现细节可能与考场的本地编译器不同。每组测试用新的内存文件系统，能读写自己建立的临时文件，无法访问本机磁盘和网络。编译时间上限 30 秒，每组运行 2 秒。每次 1 到 32 组。源码、单组输入、单组累计输出分别最多 64 KiB，程序线性内存最多 64 MiB，栈约 1 MiB。

在项目根目录运行 `node src/compiler/test.mjs`，使用 Chrome 在禁网条件下直接打开临时 HTML，检查编译、限时、异常、文件、输出限制、重新启动，以及题库中的全部参考程序和测试数据。可用 CHROME 环境变量指定浏览器可执行路径。

## 可选的引擎再生成

仅在修改编译器时使用。需要 Node.js 24、tar 和项目根目录依赖。源码由 [@live-codes/clang-wasm 0.3.0](https://www.npmjs.com/package/@live-codes/clang-wasm/v/0.3.0) 提供的 LLVM 22.1.8 工具编译，配合 [WASI SDK 33](https://github.com/WebAssembly/wasi-sdk/releases/tag/wasi-sdk-33) 的异常处理库。独立 npm 依赖已锁定到 build/package-lock.json。

```sh
cd src/compiler/build
npm ci --ignore-scripts
node worker.mjs
# 仅重新打包工具链数据时下载，脚本会先检查 SHA-256
curl -fLsS 'https://github.com/WebAssembly/wasi-sdk/releases/download/wasi-sdk-33/wasi-sysroot-33.0%2Bm.tar.gz' -o /tmp/wasi-sysroot-33.tar.gz
node assets.mjs /tmp/wasi-sysroot-33.tar.gz
```
