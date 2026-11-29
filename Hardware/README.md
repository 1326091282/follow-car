# Hardware

两块板，按“板 → 版本”组织：

- `uwb-node-board/` — UWB 节点板（同一块 PCB，锚点/目标标签两种 population）
  - `v1.0/` — V1.0 已投板（2026-11-28）：装配矩阵、布局评审基线、器件/供电/框图、生成脚本
  - `v1.1/` — 规划中；输入见 V1.0 问题表
- `main-controller/` — 主控板（STM32F407VGT6）
  - `v1.0/` — 选型/引脚方案与功能框图，原理图未开始
- `GLOSSARY.md` — 跨板术语

新版本在对应板目录下新建 `v1.x/`，旧版本保持只读，不覆盖。

设计票：[#1 UWB 节点板 V1 设计](https://github.com/1326091282/follow-car/issues/1)、[#12 主控板 V1 设计](https://github.com/1326091282/follow-car/issues/12)。
