# 红区终端 · 赛博朋克红跑团工具台

一个纯前端的 Vue 3 跑团工具网页：本地身份区分（主持人 / 玩家）、多格式剧本导入与检索、内置《赛博朋克红》规则检定，以及方格战术地图与图片场景地图。无后端，可部署到 GitHub Pages。

## 功能

- 主持人视图：剧本导入与阅读、秘密线索、队伍状态（暂离 / 退出 / 归档 / 角色移交）、先攻顺序、地图编辑。
- 玩家视图：角色卡、技能检定、骰子、只读地图、跑团笔记。
- 剧本导入：PDF、Word（docx）、Markdown、TXT 在浏览器内解析；支持全文检索和关键词工具提示。
- 地图：方格模式（棋子拖拽、按格测距、掩体、迷雾、导出 PNG/JSON）与图片模式（上传背景图 + 标记）。
- 图鉴：规则书可核验数据与推导数据均标注来源；10 个身份可切换 1d10 属性模板行，敌人模板来自规则书第 412–416 页。
- 地图库：非任务地图可保存、载入、删除，并随房间快照与手动同步 JSON 一起传递。
- 手动同步：导出会话 JSON，其他设备导入后继续跑团。

## 本地运行

需要 Node.js 18+。

```bash
npm install
npm run dev
```

构建与预览：

```bash
npm run build
npm run preview
```

单元测试：

```bash
npm test
```

## 部署到 GitHub Pages

1. 把本仓库推送到 GitHub。
2. 在仓库 `Settings → Pages → Build and deployment` 中选择 **GitHub Actions**。
3. 推送到 `main` 分支后，`.github/workflows/deploy.yml` 会自动构建并发布。
4. 工作流会使用仓库名设置 Vite 的 `base`，因此无需手动改路径。

本地构建若要模拟子路径部署：

```bash
VITE_BASE_PATH=/你的仓库名/ npm run build
```

若使用自定义域名并希望站点从根路径加载，可设置 `VITE_BASE_PATH=/`。

## 安卓版与局域网房间

项目不拆成两个工程：网页与安卓版共用同一套 `src`，Capacitor 生成的 `android/` 目录只承载原生宿主能力。

开发环境：

- Node.js 18+
- Android Studio 或 Android SDK（建议 API 35）
- JDK 17

构建 debug APK：

```bash
npm install
npm run cap:sync
npm run cap:apk
```

`cap:sync` 使用 `build:android`，会强制生成相对路径资源（如 `./assets/index.js`），避免 APK 内 WebView 找不到 `/pt/assets/...` 而出现空白页。GitHub Pages 仍可使用默认的 `./`，也可按上面的说明设置 `VITE_BASE_PATH`。

也可先同步再在 Android Studio 中打开：

```bash
npm run cap:sync
npm run cap:open
```

局域网使用：

1. 主持人在安卓 App 中进入“房间”，设置 4 位以上 PIN 并开启房间；电脑上也可先运行 `npm run dev:host` 模拟主机。
2. 房间开启后，页面会显示局域网地址二维码和加入链接；二维码不含 PIN，加入链接含 PIN，请勿公开转发。
3. 玩家在同一 Wi-Fi 下扫码后手动输入 PIN，或打开加入链接自动预填 IP/PIN/身份。
4. 浏览器不能直接扫描 NSD 服务；需要自动发现时请使用安卓 App。
5. 剧本原始文件和地图图片不通过 WebSocket 同步，请各设备自行导入同一份文件。
6. 网页端未启动 Node 主机时点击开房，会提示运行 `npm run dev:host` 或使用安卓 App。

## 同步数据的正确方式

每台设备都是独立浏览器实例，没有实时同步：

1. 主持人在自己设备上完成地图、队伍和剧本文本编辑。
2. 在“规则 / 同步”页点击“导出会话文件”，得到 JSON 文件。
3. 把 JSON 文件发给同桌玩家，玩家在“规则 / 同步”页导入。
4. 玩家修改后再次导出并发回主持人即可完成手动同步。

注意：图片场景地图的背景图不会打包进 JSON，玩家需自行导入同一张图片。

## 数据隐私

所有剧本、角色和地图数据都保存在当前浏览器（localStorage / IndexedDB），不会上传到服务器。清除浏览器数据会删除这些内容，请定期导出 JSON 备份。

## 技术栈

Vue 3 + TypeScript + Vite 5 + Tailwind CSS 3 + Pinia + Dexie + pdfjs-dist + mammoth + marked + DOMPurify + Konva。
