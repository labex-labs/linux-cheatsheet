# Linux Cheatsheet (Linux 命令速查表)

这是一个基于 [Next.js](https://nextjs.org/) 构建的多语言 Linux 命令速查表项目。本项目通过 [OpenNext](https://opennext.js.org/) 适配器（`@opennextjs/cloudflare`）将其部署在 [Cloudflare Workers](https://workers.cloudflare.com/) 上，实现了高性能的边缘计算渲染。

## ✨ 特性

- **多语言支持 (i18n)**：支持多语言界面和命令描述。非英文语言会优先使用本地化描述，并从精选数据中补充命令示例。
- **现代化 UI**：使用 [Tailwind CSS v4](https://tailwindcss.com/) 构建响应式界面，适配桌面端和移动端。
- **SEO 优化**：内置 `WebSite + CollectionPage + ItemList` 结构化数据、OpenGraph 以及 Twitter Cards，针对搜索引擎友好。
- **Cloudflare 原生部署**：使用 OpenNext 将 Next.js App Router 转换为可在 Cloudflare Workers 上运行的应用。
- **PDF 导出支持**：内置指向 Linux 命令速查表 PDF 的下载功能。

## 🛠 技术栈

- 框架：Next.js 15 (App Router)
- 语言：TypeScript
- 样式：Tailwind CSS 4
- 部署环境：Cloudflare Workers + OpenNext
- 运行环境：Node.js

## 🚀 本地开发

首先，克隆仓库并安装依赖项：

```bash
npm install
# 或者
yarn install
# 或者
pnpm install
# 或者
bun install
```

启动本地开发服务器：

```bash
npm run dev
```

在浏览器中打开 [http://localhost:3000](http://localhost:3000) 查看结果。

主要数据配置保存在 `public/linux-commands-data.json` 中，你可以通过修改该文件来更新命令列表或添加新的语言。页面的主要入口位于 `src/app/page.tsx` 与 `src/app/[lang]/page.tsx`。

## 🗂 数据说明

- `public/linux-commands-data.json`：全量命令数据源，包含所有语言版本的命令、分类、文案和站点元信息。
- `public/linux-commands-data-with-example.json`：精选命令数据源，主要用于补充多语言命令描述和示例。
- `src/lib/data.ts`：数据聚合层。页面文案直接来自 `public/linux-commands-data.json`，并从精选数据中补充命令示例。

当前 `public/linux-commands-data.json` 已补齐各语言命令描述，页面不再依赖运行时描述兜底，从而避免 `/ja`、`/fr` 等语言页面出现英文正文导致 `hreflang` 语言不匹配。

## 🔍 SEO 与多语言策略

- 结构化数据由 `src/components/StructuredData.tsx` 生成，当前输出 `WebSite` 与 `CollectionPage`，并附带命令 `ItemList`。
- 之所以不使用 `WebApplication`，是为了避免搜索引擎将页面按软件应用处理，从而触发 `aggregateRating` / `review` 等与本项目不匹配的校验要求。
- 多语言页面的 `<html lang>`、`canonical` 和 `alternates.languages` 由 App Router 元数据与前端语言设置共同维护。
- 如果新增语言或调整语言代码，请同步检查 `src/components/HtmlLangSetter.tsx`、`src/components/LanguageSelector.tsx` 以及数据文件中的 `meta.languages`。

## ✅ 维护建议

- 更新非英文命令描述时，优先保证页面正文、分类标题、按钮文案与该语言一致，避免夹杂英文整句。
- 如果新增语言或扩充命令数据，优先直接补齐 `public/linux-commands-data.json` 中的正式翻译，而不是在渲染层做临时兜底。
- 提交前建议至少执行一次 `npm run build`，确认类型、静态生成和元数据输出均正常。

## 📦 部署到 Cloudflare

本项目默认配置为部署到 Cloudflare Workers。以下是可用的构建与部署命令：

| 命令 | 描述 |
| :--- | :--- |
| `npm run build` | 构建标准的 Next.js 生产版本 |
| `npm run preview` | 使用 OpenNext 构建并在本地预览 Cloudflare Workers 版本 |
| `npm run deploy` | 使用 OpenNext 构建并将你的网站部署到 Cloudflare |
| `npm run cf-typegen` | 生成 Cloudflare 环境的 TypeScript 类型定义 |

你也可以点击下方的按钮快速部署该模板（需要配置对应的 Cloudflare 环境变量）：

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/cloudflare/templates/tree/main/next-starter-template)

## 📖 了解更多

- [Next.js 文档](https://nextjs.org/docs) - 了解 Next.js 功能和 API。
- [OpenNext Cloudflare](https://opennext.js.org/cloudflare) - 了解如何将 Next.js 部署到 Cloudflare。
- [Cloudflare Workers](https://developers.cloudflare.com/workers/) - Cloudflare Workers 官方文档。
