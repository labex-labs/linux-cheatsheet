# Linux Cheatsheet (Linux 命令速查表)

这是一个基于 [Next.js](https://nextjs.org/) 构建的多语言 Linux 命令速查表项目。本项目通过 [OpenNext](https://opennext.js.org/) 适配器（`@opennextjs/cloudflare`）将其部署在 [Cloudflare Workers](https://workers.cloudflare.com/) 上，实现了高性能的边缘计算渲染。

## ✨ 特性

- **多语言支持 (i18n)**：支持多语言界面和命令描述，非英文语言自动复用英文的命令示例。
- **现代化 UI**：使用 [Tailwind CSS v4](https://tailwindcss.com/) 构建响应式界面，适配桌面端和移动端。
- **SEO 优化**：内置完善的 Structured Data（结构化数据）、OpenGraph 以及 Twitter Cards，针对搜索引擎友好。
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
