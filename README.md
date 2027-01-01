# TermFlare

**Paste terminal text. Get an animated SVG for your README.**

[Open the editor](https://jedi-ming.github.io/termflare/) · [Sample SVG](terminal.svg) · [简体中文](#中文) · [MIT](LICENSE)

![A scripted VibeGit checkpoint demo, made with TermFlare](terminal.svg)

This example is a short storyboard of the [VibeGit demo](https://github.com/Jedi-ming/vibegit#try-the-demo). The exported image contains the transcript and CSS animation. It uses no JavaScript, network fonts or external assets.

## Make a clip

1. Paste a short session. Lines beginning with `$ ` type out as commands. Start a success line with `✓`, `OK` or `PASS`.
2. Pick a theme and speed. Choose **Still** for a static image. The editor starts in Still mode when your browser requests reduced motion.
3. Download `terminal.svg`, commit it beside your README, and paste the following Markdown.

```md
![Terminal demo](terminal.svg)
```

**Review the text before publishing.** This is a text animator. It never runs a shell or uploads input. Everything you export is readable in the SVG source, including pasted secrets. Standard ANSI color codes are stripped. Live terminal control sequences, cursor movement and recording playback are outside its scope.

Use a modern browser. The editor caps clips at 24 rows, roughly 90 display columns per line and 5,000 characters. Font widths and animation support vary by viewer. Download the still version for clients that block animations.

## Run offline

Clone or download this repository and open `index.html` in your browser. No build step, external package or server required. Run `node --test` with Node.js 24 for the renderer tests.

## 中文

[打开编辑器](https://jedi-ming.github.io/termflare/)，把命令和输出贴进去，选择主题和速度，下载一张可以放在 GitHub README 的 SVG 动图。命令行以 `$ ` 开头，成功提示可以用 `✓`。选择 **Still** 导出静态图。

文字只在浏览器里处理，不会执行命令。分享前请手动去掉密码、令牌等敏感内容，导出的 SVG 会保留原文。
