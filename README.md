# 红区终端 · 赛博朋克红跑团工具台

一个纯前端的 Vue 3 跑团工具网页：本地身份区分（主持人 / 玩家）、多格式剧本导入与检索、内置《赛博朋克红》规则检定，以及方格战术地图与图片场景地图。无后端，可部署到 GitHub Pages。

## 功能

- 主持人视图：剧本导入与阅读、秘密线索、队伍状态（暂离 / 退出 / 归档 / 角色移交）、先攻顺序、地图编辑。
- 玩家视图：角色卡、技能检定、骰子、只读地图、跑团笔记。
- 剧本导入：PDF、Word（docx）、Markdown、TXT 在浏览器内解析；支持全文检索和关键词工具提示。
- 地图：方格模式（棋子拖拽、按格测距、掩体、迷雾、导出 PNG/JSON）与图片模式（上传背景图 + 标记）。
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
