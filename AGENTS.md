# AGENTS.md

## 项目记忆

本项目是「出海工具箱 & API/SDK 灵感库」静态导航站，目录为 `/Users/superlls/personal/opc-tools/opc-toolbox-navigator`，GitHub 仓库为 `LeoLee0812/opc-toolbox-navigator`。

## 构建与内容规则

- 设计系统复用姊妹站 `/Users/superlls/personal/opc-stack-academy`：Next.js 16 静态导出、shadcn/Base UI、GSAP、Fuse.js。
- Base UI 链接组件使用 `render={<Link />}` 写法，不使用 Radix 风格的 `asChild`。
- 内容流水线按阶段执行：联网核实 `data/research/*.json` → `make-batches.py` 切批 → 起草 → 审校 → `merge-batches.py` 合并 → `validate.mjs` 校验 → build → push。
- 定价信息必须注明「核实于 2026-07」。拿不准时标注「待核实」，不要编造数字。
- 线上域名是 `https://toolbox.saveme505.help`，部署时继续遵守全局 Vercel 域名规则。
