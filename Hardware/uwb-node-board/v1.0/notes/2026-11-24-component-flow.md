# 器件级电路框图：车载锚点 vs 目标标签

依据 [规格 #1](https://github.com/1326091282/follow-car/issues/1)。这是**器件级**版本：每个实线框对应一个器件位号，不再用“输入保护/电池节点”这类功能块当框。功能叙事版仍保留在 [2026-11-24-circuit-flow.md](2026-11-24-circuit-flow.md)。

![车载锚点器件级连接](../diagrams/anchor-component-flow.png)

![目标标签器件级连接](../diagrams/target-component-flow.png)

## 读图约定

- **实线框 = 一个器件**，框内第一行是位号，第二行是型号/功能。
- **虚线框 = 同功能器件分组**，不是器件；例如“分压取样”“按键”“状态指示”。
- **连线 = 网络**，不是器件；5V、VIN、3V3、GND、UART、SPI1、PA1、CH9 都画成线，不单独占框。
- 橙色是电源，蓝色是信号/控制，绿色虚线是 UWB 空口，灰色是外部设备/连接器。
- “3V3（板内）”是每块节点板自己的 3.3V 轨；锚点与目标标签之间没有 3.3V 或 UART 连线。

## 按器件整理

### 电源与输入

| 位号 | 器件 | 锚点 | 目标 | 连接与作用 | 备注 |
|---|---|---|---|---|---|
| CN1 | GH1.25-4P | 装 | DNP | 1=5V，2=TX，3=RX，4=GND；锚点唯一供电入口 | 5V 进 U3，不进 3V3 网 |
| J1 | XH2.54-2P | DNP | 装 | 1S 电池座，接电池包正负极 | 电池包必须带保护板 |
| SW1 | 电源开关 | DNP | 装 | J1 之后、F1 之前，整机断电 | 位号待定 |
| F1 | PTC 1A | DNP | 装 | 过流保护，位于 SW1 与电池节点之间 | 位号待定 |
| D1 | SS14 | DNP | 装 | 防反接，电池节点之后、U3 之前 | 肖特基，VF 约 0.3–0.4V |
| D2 | TVS | 选装 | DNP | 锚点 5V 对 GND 的浪涌/过压保护 | 位号/型号待定；不加也能工作，但失去 5V 入口保护 |
| U3 | TPS63802 / TPS63020 | 装 | 装 | buck-boost，3.3V/2A；输入 5V 或 1S 电池 | **不是 ME6211**；1S 低压时要升压，ME6211 只能降 |
| R2 | 100k | DNP | 装 | 电池分压上臂 | 接 PTC 后、D1 前 |
| R3 | 100k | DNP | 装 | 电池分压下臂 | 中点接 PA1 |
| C5 | 100nF | DNP | 装 | PA1 ADC 滤波 | 与 R2/R3 组成分压 |
| C1/C2 | 10uF/100nF | 装 | 装 | U3 输入去耦 | 靠近 VIN |
| C3/C4 | 10uF/100nF | 装 | 装 | U3 输出去耦 | 靠近 3V3 |
| C9–C16 | 100nF/4.7uF/1uF | 装 | 装 | U2/U1 去耦与储能 | 按数据手册就近放置 |

### 控制、射频与人机接口

| 位号 | 器件 | 锚点 | 目标 | 连接与作用 | 备注 |
|---|---|---|---|---|---|
| U1 | STM32F103CBT6 | 装 | 装 | 主控；SPI1 控制 U2，USART1 回主控/调试，PA1 采样，PA3 状态灯，PB14 角色 | C8T6 可 pin-to-pin 替换，但 V1 用 CBT6 |
| U2 | BU03 (DW3000) | 装 | 装 | UWB 射频；SPI 从机，IRQ/RSTN/WAKEUP 接 U1 | 只用 CH9 7987.2MHz；天线净空按模块要求 |
| Y1 | 8MHz 晶振 | 装 | 装 | U1 主时钟 | C6/C7 用 33pF（规格 #1） |
| R1 | 1k | 装 | 装 | LED1 限流 | PA3 驱动 |
| LED1 | 单色状态灯 | 装 | 装 | 状态指示 | 已删除 WS2812 |
| JP1 | 3P 跳线 | 装 | 装 | PB14 角色：1-2=目标，2-3=锚点 | 禁止悬空 |
| H2 | 1x4 SWD | 装 | 装 | SWDIO/SWCLK/GND；3V3 脚 NC | 避免烧录器反灌 |
| OLED1 | MC096GW | DNP | 装 | SSD1315，3.3V；软 I2C PB12/PB13 | 模块自带 4.7k 上拉，不装外部上拉 |
| U4 | 按键 | DNP | 装 | PB15 到 GND，按下为低 | 与 R6 组成按键电路 |
| R6 | 10k | DNP | 装 | PB15 上拉到 3V3 | 位号待定 |

### 外部组件（不在本板 BOM 内）

| 组件 | 角色 | 连接 | 备注 |
|---|---|---|---|
| 车载主控 | 锚点侧上位机 | 5V/GND 供 CN1；UART 与 U1 通信 | 至少 3 路 UART，轮询 3 个锚点 |
| 1S 电池包 + 保护板 | 目标侧电源 | J1 输入 | 过充/过放/过流保护在电池侧；板上不做充电 |
| 目标标签 | 锚点侧空口对端 | CH9 DS-TWR | 只应答，不参与解算 |
| 3 个车载锚点 | 目标侧空口对端 | CH9 DS-TWR | 由车载主控轮询 |

## 两种 population matrix

| 器件 | 锚点 | 目标标签 |
|---|---|---|
| CN1 | 装 | DNP |
| J1 / SW1 / F1 / D1 | DNP | 装 |
| R2 / R3 / C5 | DNP | 装 |
| OLED1 / U4 / R6 | DNP | 装 |
| U1 / U2 / U3 / Y1 / R1+LED1 / JP1 / H2 | 装 | 装 |

## 几个容易看错的点

1. **U3 是 buck-boost，不是 ME6211。** 1S 电池 3.0–4.2V 经 D1 后可能低于 3.3V；ME6211 只能降，会掉出稳压。锚点 5V 进 buck-boost 也没问题。
2. **CN1 只供 5V，不供 3.3V。** 3.3V 进 buck-boost 没有升压余量；CN1-1 若接 3.3V，U3 无法维持输出。H2-1 也设为 NC。
3. **分压接在 PTC 后、D1 前。** PA1 读到电池真实电压，不含 D1 压降；D1 之后的 VIN 会低 0.3–0.4V。
4. **OLED 只能软件 I2C。** PB12/PB13 不是硬件 I2C2；I2C2 在 PB10/PB11 且不可重映射，PB10 又被 U2 WAKEUP 占用。
5. **目标标签不装 CN1。** 它不做 UART 回传，只通过 CH9 空口做 DS-TWR 应答；锚点才装 CN1。
6. **图里的“目标标签/3 个车载锚点”是外部系统块**，不是本板器件；本板器件是 U1/U2/U3/连接器等。

## 待定项

- D2、F1、SW1、R6 的位号和具体型号待 #2 T1a 定；图中先按功能命名。
- U3 在 TPS63802 与 TPS63020 之间二选一，按封装、静态电流、峰值电流和供货定。
- Y1/C6/C7 只画了 Y1；C6/C7 按规格 #1 用 33pF，布局时紧贴 Y1。
- 最终 BOM、封装、DRC 以 [#2 T1a](https://github.com/1326091282/follow-car/issues/2) 为准。

## 文件

- 锚点器件图：[`Hardware/uwb-node-board/v1.0/diagrams/anchor-component-flow.png`](../diagrams/anchor-component-flow.png)
- 目标器件图：[`Hardware/uwb-node-board/v1.0/diagrams/target-component-flow.png`](../diagrams/target-component-flow.png)
- 生成脚本：[`Hardware/uwb-node-board/v1.0/diagrams/render_component_flow.py`](../diagrams/render_component_flow.py)
- 功能叙事版：[`Hardware/uwb-node-board/v1.0/notes/2026-11-24-circuit-flow.md`](2026-11-24-circuit-flow.md)

> 说明：图中每个实线框是一个器件；虚线框只是分组。网络名画在连线上，不单独占框。