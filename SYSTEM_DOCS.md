# Galactic Chat - 系统文档

## 1. 项目简介 (Project Overview)
**Galactic Chat** 是一个基于 **Next.js 14** 构建的现代化 AI 聊天 Web 应用。
- **界面风格**: 1:1 复刻 **WeChat PC版**，采用极简、清爽的配色（灰底、绿气泡）。
- **核心功能**: 支持实时的 AI 对话，目前已接入 **Gemini 2.5 Flash Lite** 模型。
- **技术栈**: Next.js (App Router), Tailwind CSS, TypeScript。

## 2. 关键文件结构与功能 (File Structure)

### 📂 核心代码 (`src/`)

#### 🎨 前端界面 (Frontend)
- **`src/components/ChatInterface.tsx`** (核心组件)
  -这是整个聊天窗口的代码。
  - **功能**: 管理聊天记录 (`messages`状态)、处理用户输入、发送请求给后端、渲染微信风格的气泡。
  - **关键逻辑**: `handleSend` 函数负责把消息发给 `/api/chat` 并接收回复。

- **`src/app/globals.css`** (全局样式)
  - 定义了微信风格的配色变量（如 `--user-bubble` 绿色）。
  - 处理了滚动条样式。

- **`src/app/page.tsx`** (主页)
  - 应用的入口页面，引入了 `ChatInterface` 组件。

#### ⚙️ 后端 API (Backend)
- **`src/app/api/chat/route.ts`** (API 路由)
  - 这是一个运行在服务端的 API 接口。
  - **功能**: 接收前端发来的 `message`，把 API Key 拼装好，转发请求给 Google 的 Gemini 接口。
  - **目前配置**: 使用了 `gemini-2.5-flash-lite` 模型，并做了详细的错误日志记录。

### 📄 配置文件 (Config)

- **`.env.local`** (私密配置)
  - **主要作用**: 存放你的 `GEMINI_API_KEY`。这个文件不会被上传到 Git，保证安全。

- **`tailwind.config.ts`** (Tailwind 配置)
  - 配置了颜色变量的映射，让 CSS 类名（如 `bg-primary`）生效。

- **`run_dev.bat`** (启动脚本)
  - **Windows 专用脚本**。
  - **作用**: 自动设置环境变量（把 npm/node 加入路径）并启动服务器，解决你电脑上找不到命令的问题。

## 3. 如何运行 (How to Run)
双击或在终端运行：
```powershell
.\run_dev.bat
```
然后访问: `http://localhost:3000`

---
*Created by Antigravity Agent*
