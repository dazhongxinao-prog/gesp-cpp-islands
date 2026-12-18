# 码力群岛的素材和第三方组件

项目自编代码、题库、教案和配套文档使用 [MIT 许可证](LICENSE)。下列第三方组件和素材保留各自的许可与来源声明。

## 浏览器与构建依赖

- 游戏使用 Preact 渲染界面，CodeMirror 和 Lezer 提供代码编辑与语法支持，Lucide 提供界面图标，canvas-confetti 绘制庆祝效果。根目录的 `package-lock.json` 记录了各包的版本和来源。
- esbuild 负责打包。构建脚本读取实际进入游戏的 npm 依赖，将其许可原文连同项目许可证写入游戏 HTML 的 `script#licenses` 中。查找该标记即可离线查阅。Playwright Core 用于测试、重绘地图和生成打印资料，Prettier 用于源代码排版。

## 离线 C++11 工具链

[完整的编译器声明](src/compiler/THIRD-PARTY-NOTICES.txt) 包含上游版本、修改记录、版权与许可原文，同一文本已嵌入编译器 Worker。离线压缩包也在相同相对路径下附上副本。

- 主要来源包括 [@live-codes/clang-wasm](https://www.npmjs.com/package/@live-codes/clang-wasm/v/0.3.0)、[wasm-idle](https://github.com/seo-rii/wasm-idle) 和 [WASI SDK](https://github.com/WebAssembly/wasi-sdk/releases/tag/wasi-sdk-33)。依赖锁文件位于源码的 `src/compiler/build/` 目录。
- libc++ 的 Unicode 数据表保留了各头文件内的 Unicode 许可声明。上游另对 `memfs.c` 提醒，该文件没有单独的许可头，依赖其声明前请向相应作者核实条款。详见编译器声明的 `bin/memfs.wasm.gz` 段落。
- 重新生成工具链的步骤见源码中的 `src/compiler/README.md`。保留原始声明和修改记录，避免在压缩时丢失。

## 美术、截图与声音

四座岛由本项目的 Canvas 和 SVG 代码绘制。早期岛屿、角色和图标使用生成式图像工具制作。素材记录见源码中的 `docs/art.md`。截图来自实际游戏，学情界面使用模拟数据。

游戏使用 [Kenney Interface Sounds](https://kenney.nl/assets/interface-sounds) 的五个音效，转码为 MP3，适用 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。文件位于 `src/assets/`，分别为 `click_002.mp3`、`confirmation_002.mp3`、`drop_003.mp3`、`error_004.mp3`、`maximize_007.mp3`。

## 课程参考

课程对照表引用 CCF GESP 的标准和修订说明。游戏中的练习与教学材料由本项目编写。GESP 及相关组织名称用来说明适用的学习范围，本项目独立开发。
