# Better Hetao

更好的核桃 OJ（Tampermonkey）插件。

由 [mywwzh](https://github.com/mywwzh) 发起，由 [YaoOnion](https://github.com/YaoOnion) 维护。

## 特别鸣谢

Claude Opus 4.8 提供了项目中 Auth 头的获取思路

Anthropic 我这辈子再也不骂你价格高了 \\😭/

## 功能

- 在核桃 OJ 题目详情页追加操作按钮：
  - **复制题面**：将题目 Markdown 复制到剪贴板。
  - **发送到 CPH**：把样例发送到本地 [Competitive Companion](https://github.com/jmerle/competitive-companion) 端口。
- 自动从页面请求中捕获 `authorization` token，用于复制题面时的接口认证。
- 支持远程更新：按版本号区分 `pub` / `perview` 通道。

## 安装

1. 安装浏览器扩展 [Tampermonkey](https://www.tampermonkey.net/)。
2. 从 Release 或静态站点安装脚本：
   - 稳定版：`https://static.yaoonion.fun/better-hetao/pub/script.user.js`
   - 预览版：`https://static.yaoonion.fun/better-hetao/perview/script.user.js`

## 开发

```bash
# 安装依赖
npm install

# 开发编译（监听）
npm run dev

# 完整构建（生成 dist/HTOJ-better.user.js）
npm run build

# 类型检查
npm run typecheck
```

## 构建流程

本项目参考 [oicpp-sample-tester](https://github.com/SuperUseryjh/sample-fetch) 的架构，采用三段式构建：

1. `tsc` 将 `src/` 编译到 `dist/`。
2. `esbuild` 将 `dist/main.js` 打包为 `dist/bundle.js`。
3. `scripts/generate-userscript.js` 读取 `package.json` 中的 `userscript` 元数据，拼接脚本头，生成最终 `dist/HTOJ-better.user.js`。

## 远程更新机制

- 脚本运行时通过 `GM_info.script.version` 获取自身版本。
- 标准三段式版本号（如 `1.0.0`）走 `pub` 通道；其他版本（如 `1.0.0-alpha2`）走 `perview` 通道。
- 两个通道使用不同的检查间隔。
- 拉取 `https://static.yaoonion.fun/better-hetao/{status}/version.json` 与本地版本对比，发现新版时弹出通知。

## CI / Release

`.github/workflows/build.yml`：

- 所有分支推送都会构建并上传 artifact。
- 仅 `main` 分支会：
  1. 创建 GitHub Release；
  2. 将 `dist/HTOJ-better.user.js` 推送到 `SuperUseryjh/static` 仓库的 `better-hetao/{status}/script.user.js`；
  3. 将 `package.json` 重命名为 `version.json` 一并推送。

## 项目结构

```
.
├── src/
│   ├── api.ts              # 更新检查、复制题面接口
│   ├── authInterceptor.ts  # 页面 authorization token 拦截器
│   ├── config.ts           # 常量配置
│   ├── cph.ts              # Competitive Companion 发送逻辑
│   ├── main.ts             # 入口
│   ├── samples.ts          # 样例提取
│   ├── types.ts            # 类型声明
│   ├── ui.ts               # 按钮与设置面板
│   └── utils.ts            # 通用工具
├── scripts/
│   ├── bundle.js           # esbuild 打包
│   └── generate-userscript.js  # 脚本头拼接
├── dist/                   # 构建产物（.gitignore 忽略）
├── package.json
└── tsconfig.json
```

## 贡献

- [mywwzh](https://github.com/mywwzh)：项目发起人。
- [YaoOnion](https://github.com/YaoOnion)：项目维护人。
