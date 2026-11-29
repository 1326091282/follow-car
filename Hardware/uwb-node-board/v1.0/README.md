# UWB 节点板 V1.0

状态：已投板（2026-11-28），待回板。41 位号，40.0×59.9 mm，双面板；DRC 1 条 Netlist Error。

## 文件

- `POPULATION-MATRIX.md` — 两种 population 的装/不装矩阵
- `layout-review-baseline.md` — 布局评审基线（P0/P1/P2/P3 问题）
- `notes/` — 器件、测距架构、电路流程、电源开关、TPS63802
- `diagrams/` — 锚点/标签框图、布局工程 JSON/HTML、生成脚本

## 关键约束

- 锚点：CN1 供 5V；标签：CN2 → SW2 → VIN 供电池。
- CN1 线序：1=5V、2=节点 TX、3=节点 RX、4=GND；主控端必须交叉。
- 同一 VIN 网无 ORing：CN1 与 SW2 输出严禁同时接。
- V1.0 无 D1/F1/PTC/TVS、无 PA1 电池分压、无 PB14、无 22Ω。

设计票：[#1 UWB 节点板 V1 设计](https://github.com/1326091282/follow-car/issues/1)。
