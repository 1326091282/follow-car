# 节点板电路流程：车载锚点 vs 目标标签

依据：[规格 #1](https://github.com/1326091282/follow-car/issues/1)。V1 是**同一块节点板、两种 population matrix**，不是两块完全不同的板。下图只画设计边界和能量/信号流向，不替代最终原理图；具体网表、封装和 DRC 以 [#2 T1a](https://github.com/1326091282/follow-car/issues/2) 的设计包为准。

> 器件级版本（每个实线框=一个器件位号）见 [2026-11-24-component-flow.md](2026-11-24-component-flow.md)。

![车载锚点电路流程](../diagrams/anchor-circuit-flow.png)

![目标标签电路流程](../diagrams/target-circuit-flow.png)

## 读图约定

- **橙色**：电源路径；**蓝色**：信号/控制；**绿色虚线**：UWB 空口；**灰色**：外部设备或连接器。
- 箭头表示能量或数据流向；SPI/UART/SWD 是双向，图中用双箭头表示。
- “3V3 电源轨（板内）”指每块节点板自己的 3.3 V 轨，不是锚点与标签之间共享一根 3.3 V 线。
- 锚点只装 CN1 5 V 入口；目标标签只装 1S 电池入口。两者共用 U3、STM32、BU03、状态灯、PB14 和 SWD。

## 车载锚点

### 电源路径

```mermaid
flowchart LR
  subgraph P["① 电源路径（5 V 输入）"]
    direction LR
    MC["车载主控<br/>5 V / GND / UART"] -->|5 V| CN1["CN1 GH1.25-4P<br/>5V / GND / TX / RX"]
    CN1 -->|5 V| TVS["输入保护<br/>TVS / 过压"]
    TVS --> VIN["VIN"]
    VIN --> U3["U3 buck-boost<br/>TPS63802 / TPS63020<br/>3.3 V / 2 A"]
    U3 --> R3V3["3V3 电源轨（板内）"]
  end
  subgraph S["② 信号 / 控制 / 射频"]
    direction LR
    MC2["车载主控<br/>UART 115200 8N1"] <-->|UART TX/RX<br/>22 Ω + TVS| STM["STM32F103CBT6<br/>USART1 / SPI1<br/>IRQ / RSTN / WAKEUP<br/>PA3 / PB14 / SWD"]
    STM <-->|SPI1| UWB["BU03 (DW3000)<br/>CH9 7987.2 MHz"]
    UWB <-->|CH9 DS-TWR| TAG["目标标签"]
    STM -->|PA3| LED["状态灯<br/>PA3 + 1 k"]
    STM -->|PB14| STRAP["PB14 角色跳线<br/>1-2 目标 / 2-3 锚点"]
    STM <-->|SWD| H2["SWD H2<br/>3V3 脚 NC"]
  end
  R3V3 -.->|3V3| STM
  R3V3 -.->|3V3| UWB
  R3V3 -.->|3V3| LED
```

### 关键点

- CN1 是锚点**唯一**供电入口；5 V 经 TVS/过压保护进 VIN，再由 U3 降到 3.3 V。
- 锚点不装 J1、电源开关、PTC、D1、电池分压、OLED、按键；这些器件的 footprint 仍在同一块 PCB 上，但 BOM 为 DNP。
- H2 的 3V3 脚为 **NC**，只保留 SWDIO/SWCLK/GND，避免烧录器反灌。
- PB14 跳线 2-3 短接为锚点；悬空是错误态，不能静默当锚点。
- 主控按 UART 端口轮询 3 个锚点；锚点本地完成 DS-TWR，回 `addr/seq/range/status/CRC`。

## 目标标签

### 电源路径

```mermaid
flowchart LR
  subgraph P["① 电源路径（1S 锂电）"]
    direction LR
    BAT["1S LiPo<br/>3.0–4.2 V<br/>外置保护板"] --> PROT["保护板<br/>过充/过放/过流"]
    PROT --> J1["J1 XH2.54-2P"]
    J1 --> SW["电源开关"]
    SW --> PTC["PTC 1 A"]
    PTC --> NODE["电池节点"]
    NODE -->|电池真实电压| DIV["R2/R3 100 k + C5<br/>100 nF → PA1"]
    NODE --> D1["D1 SS14"]
    D1 --> VIN["VIN"]
    VIN --> U3["U3 buck-boost<br/>3.3 V / 2 A"]
    U3 --> R3V3["3V3 电源轨（板内）"]
  end
  subgraph S["② 信号 / 控制 / 射频"]
    direction LR
    STM["STM32F103CBT6<br/>SPI1 / IRQ / RSTN / WAKEUP<br/>PA1 / PA3 / PB14<br/>PB12/PB13 软 I2C<br/>SWD"]
    UWB["BU03 (DW3000)<br/>CH9 7987.2 MHz"]
    OLED["OLED MC096GW<br/>SSD1315<br/>软 I2C"]
    KEY["按键<br/>PB15 → GND<br/>10 k 上拉"]
    LED["状态灯<br/>PA3 + 1 k"]
    STRAP["PB14 角色跳线<br/>1-2 目标 / 2-3 锚点"]
    H2["SWD H2<br/>3V3 脚 NC"]
    ANCH["3 个车载锚点"]
    STM <-->|SPI1| UWB
    STM -->|软 I2C| OLED
    STM -->|PB15| KEY
    STM -->|PA3| LED
    STM -->|PB14| STRAP
    STM <-->|SWD| H2
    UWB <-->|CH9 DS-TWR| ANCH
    DIV -.->|PA1 ADC| STM
  end
  R3V3 -.->|3V3| STM
  R3V3 -.->|3V3| UWB
  R3V3 -.->|3V3| OLED
```

### 关键点

- 电池路径顺序固定为 **J1 → 开关 → PTC → 电池节点 → D1 → VIN**；分压接在 **PTC 后、D1 前**，所以 PA1 读到的是电池真实电压，不含 D1 压降。
- 目标标签**不装 CN1**，不做 UART 回传；它只通过 CH9 空口做 DS-TWR 应答。
- OLED 走软件 I2C（PB12/PB13），模块自带 4.7 k 上拉，不装外部上拉；不初始化硬件 I2C2。
- 按键是 PB15 到 GND，10 k 上拉到 3V3；按下为低。
- 电池必须带独立保护板；板上不做充电，必须用外部 1S 充电器。固件低压 cutoff 3.2–3.3 V。

## 两种 variant 的差异

| 项目 | 车载锚点 | 目标标签 |
|---|---|---|
| 供电入口 | CN1 5 V | J1 1S 电池 |
| 电池路径 J1/开关/PTC/D1 | DNP | 装 |
| 电池分压 R2/R3 + C5 | DNP | 装，接 PA1 |
| 有线 UART | CN1 → 车载主控 | 不装 CN1，无 UART |
| OLED | DNP | 装，软件 I2C |
| 按键 | DNP | 装，PB15 到 GND |
| PB14 角色 | 2-3 短接 = 锚点 | 1-2 短接 = 目标标签 |
| UWB 角色 | 被主控轮询，发起 DS-TWR | 只应答 DS-TWR |
| 共用 | U3 / STM32 / BU03 / 状态灯 / SWD / PCB | 同左 |

## 和规格的对应关系

- 规格 [#1](https://github.com/1326091282/follow-car/issues/1)：电源树、CN1 pinout、D1 位置、PB14 角色、H2-1 NC、OLED 软 I2C、按键到 GND、PA1 分压、U3 buck-boost。
- 实施票 [#2 T1a](https://github.com/1326091282/follow-car/issues/2)：把本图的流程落到最终原理图/PCB/BOM 矩阵；本图不替代 T1a 的设计评审。
- 元件依据：[`Hardware/uwb-node-board/v1.0/notes/2026-11-23-components.md`](2026-11-23-components.md)；测距/几何依据：[`Hardware/uwb-node-board/v1.0/notes/2026-11-23-ranging-architecture.md`](2026-11-23-ranging-architecture.md)。

## 文件

- 锚点图：[`Hardware/uwb-node-board/v1.0/diagrams/anchor-circuit-flow.png`](../diagrams/anchor-circuit-flow.png)
- 目标图：[`Hardware/uwb-node-board/v1.0/diagrams/target-circuit-flow.png`](../diagrams/target-circuit-flow.png)
- 生成脚本：[`Hardware/uwb-node-board/v1.0/diagrams/render_circuit_flow.py`](../diagrams/render_circuit_flow.py)

> 注：图中“3V3 电源轨（板内）”是每块板自己的 3.3 V 轨；锚点与目标标签之间只有 CH9 空口，没有 3.3 V 或 UART 连线。
