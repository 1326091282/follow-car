# 元件关键参数核查笔记（STM32F103C8T6 + BU03 + ME6211C33 + WS2812B-2020 + MC096GW）

日期：2026-11-23
适用板卡：自主跟随小车主板（1S 锂电 → SS14 → VIN → ME6211C33 → 3V3）

## 已查阅范围

本笔记只采信**一手文档**（原厂数据手册、原厂 FAQ/规格书、标准组织文档、元器件厂商 PDF）。已实际打开并逐条取数的文档：

| 文档 | 版本 / 日期 | 链接 |
|---|---|---|
| 安信可 BU03 规格书 | V1.1.1 / 2025-01-03 | https://aithinker-static.oss-cn-shenzhen.aliyuncs.com/docs/Public%20Document%20Center/UWB/uwb_1/Specification/BU03_V1.1.1%20Specification-20250103.pdf |
| 安信可 BU03 定位模组 FAQ | 2024-09-12 | https://aithinker-static.oss-cn-shenzhen.aliyuncs.com/docs/Public%20Document%20Center/UWB/uwb_1/Support/bu03%E5%AE%9A%E4%BD%8D%E6%A8%A1%E7%BB%84faq_202409121158.pdf |
| 安信可 BU03 功耗测试报告 | 2024-07-23 | https://aithinker-static.oss-cn-shenzhen.aliyuncs.com/docs/Public%20Document%20Center/UWB/uwb_1/PowerConsumption/BU03%E6%A8%A1%E7%BB%84%E5%8A%9F%E8%80%97%E6%B5%8B%E8%AF%95%E6%8A%A5%E5%91%8A20240723.pdf |
| 南京微盟 ME6211 系列数据手册 | Ver07 | https://www.unikeyic.com/media/datasheet/5d/08/030d/5d08030d3802f69a79cb4c5f52749d33.pdf （厂商站：https://www.microne.com.cn ） |
| WorldSemi WS2812B-2020-V6 数据手册 | V1.4 | https://www.world-semi.com/downloads/datasheets/en/ws2812b-2020-v6-1.0.pdf |
| LCDWiki MC096GX 模块页（含模块原理图 PDF 链接） | 页面现行版 | https://www.lcdwiki.com/zh/0.96inch_OLED_Module_MC096GX |
| MC096 系列模块原理图 PDF（由上面 GX 页面直接链接） | — | https://www.lcdwiki.com/res/MC096VX/0.96inch-OLED-MC096VX-schematic-diagram.pdf |
| ST STM32F103x8/xB 数据手册 | DS5319 Rev 20 | https://www.st.com/resource/en/datasheet/stm32f103c8.pdf |
| ST STM32F10xxx 参考手册 | RM0008 | https://www.st.com/resource/en/reference_manual/rm0008.pdf |
| JST XH 系列 | 现行 PDF | https://www.jst-mfg.com/product/pdf/eng/eXH.pdf |
| JST SH 系列 | 现行 PDF | https://www.jst-mfg.com/product/pdf/eng/eSH.pdf |
| JST GH 系列 | 现行 PDF | https://www.jst-mfg.com/product/pdf/eng/eGH.pdf |
| Vishay SS14（SS14HM3_B/IA、SS14-M3/IA） | 修订 2025-03-12，文档号 98678 | https://www.vishay.com/docs/98678/ss14hm3_bia_ss14-m3ia.pdf |
| Panasonic NCR18650B 数据手册（1S 锂离子放电曲线代表） | — | https://www.orbtronic.com/content/NCR18650B-Datasheet-Panasonic-Specifications.pdf |
| Fortune DW01A 锂电保护 IC | — | http://yieternal.com/uploads/admin/20230512/1683861977752.pdf |
| TP4056 线性充电 IC | — | https://dlnmh9ip6v2uc.cloudfront.net/datasheets/Prototyping/TP4056.pdf |

**受限、未能取得的来源（已在正文标注"未查到"）**：Qorvo 官网（含 DW3000 数据手册 da007992）对所有请求返回 Vercel Security Checkpoint / HTTP 429；Mouser 全站（含 mouser.cn、lv、cz）对自动请求返回 403 "Access Denied - Traffic from this source has been identified as automation"；archive.org、r.jina.ai 代理在本机网络不可达；alldatasheet 返回 403。因此 **DW3000 原厂数据手册未能取得全文**，凡只能由该文档定论的参数，本笔记一律写"未查到"，不猜值。

## 本笔记回答什么 / 不回答什么

**回答**：上述七类元件在"数据手册里写死的数值"——供电范围、电流、压差、电平阈值、复用功能、额定电流、接触电阻、保护阈值，以及由这些数值直接算出的边界（如 1S 锂电经 LDO 的稳压区间）。

**不回答**：不判断原理图/PCB 是否正确（只指出与数据手册**冲突**之处）；不给布局布线建议的最终尺寸；不评估 UWB 定位算法精度；不替代实测（纹波、瞬态跌落、温升均需上板测量）。所有"计算值"都单独标注，与"手册值"区分。

---

## 0. 速览

| 元件 | 决定性数值 | 出处 |
|---|---|---|
| BU03 | DW3000 纯射频模组，SPI 接口，VCC 2.5–3.6V，启动瞬时 176mA | BU03 规格书 p.7–11 / FAQ |
| ME6211C33 | 500mA max，120mV@100mA、260mV@200mA，Iq 55µA | ME6211 Ver07 p.5 |
| WS2812B-2020 | VDD 3.3–5.3V，每通道 12mA，VIH=0.55×VDD | WS2812B-2020-V6 V1.4 p.1/3 |
| MC096GW | SSD1315，I2C 0x3C/0x3D，VCC 3.3–5V，0.06W | LCDWiki 模块页 |
| STM32F103C8T6 | SPI1 ≤18MHz，I2C2 仅 PB10/PB11 且不可重映射 | DS5319 表 43 / RM0008 |
| SS14 | VF ≤0.5V@1A；曲线 ≈0.30V@100mA、≈0.39V@300mA | Vishay 98678 |
| XH / SH / GH | 3A·10mΩ / 1A·20mΩ / 1A·30mΩ | JST eXH/eSH/eGH p.1 |

---

## 1. 安信可 BU03

### 1.1 身份：是 DW3000，但**不是**自带测距固件的模组

- 主芯片：**Decawave/Qorvo DW3000 系列**。原厂 FAQ 原文：「BU03 内置一颗 DW3000 的 UWB 射频前端芯片，**属于纯射频模组**」（[BU03 FAQ](https://aithinker-static.oss-cn-shenzhen.aliyuncs.com/docs/Public%20Document%20Center/UWB/uwb_1/Support/bu03%E5%AE%9A%E4%BD%8D%E6%A8%A1%E7%BB%84faq_202409121158.pdf)）。规格书特性页同样写「Based on Decawave DW3000 series chip」（[规格书](https://aithinker-static.oss-cn-shenzhen.aliyuncs.com/docs/Public%20Document%20Center/UWB/uwb_1/Specification/BU03_V1.1.1%20Specification-20250103.pdf)）。
- **模组本体不含 TWR/PDOA 固件**：24 个引脚里只有 SPI（CSN/MOSI/MISO/CLK）、9 个 GPIO、电源和地，**没有任何 UART 脚**（规格书表 5，p.9–11）。FAQ 里说的"串口用来 AT 指令通信"指的是 BU03-Kit 那块**板载 MCU** 的串口，不是模组本身。
- 结论：TWR/PDOA 测距、信道配置、SPI 时序，全部要由主机 MCU（本项目即 STM32F103C8T6）跑 DW3000 驱动实现。别把它当"发 AT 就出坐标"的模组。

### 1.2 供电与电流

| 参数 | 数值 | 条件/出处 |
|---|---|---|
| VCC（脚 6、7） | 2.5–3.6 V | 表 5，p.10 |
| VDD（脚 5） | 1.8–3.6 V（表 5）；特性页写 2.5–3.6 V | 表 5 p.9 / 特性页，**文档自相矛盾** |
| 推荐外部电源能力 | ≥200 mA | 表 5 脚 5 注 |
| IO 电平 | 3.3 V；VIH≥0.7×VDD，VIL≤0.3×VDD，IMAX 10 mA | 规格书电气特性 |
| TX 峰值（CH9, 0.85Mbps） | 26.43 mA | 表 4 |
| TX 峰值（CH5, 0.85Mbps） | 18.77 mA | 表 4 |
| RX 峰值（CH9, 0.85Mbps） | 53.97 mA | 表 4 |
| RX 峰值（CH5, 6.81Mbps） | 44.14 mA | 表 4 |
| **启动瞬时电流** | **176 mA** | 表 4（功耗报告未复测此项） |
| Deep sleep | 142 nA | 表 4（特性页写 <1µA） |

功耗报告（[2024-07-23](https://aithinker-static.oss-cn-shenzhen.aliyuncs.com/docs/Public%20Document%20Center/UWB/uwb_1/PowerConsumption/BU03%E6%A8%A1%E7%BB%84%E5%8A%9F%E8%80%97%E6%B5%8B%E8%AF%95%E6%8A%A5%E5%91%8A20240723.pdf)，KEYSIGHT N6705C，3.3V/25°C）与表 4 数值逐项一致，可作为交叉验证。

**注意**：176mA 是"瞬时启动"，规格书没有给 TX 突发时的更短脉冲峰值；UWB 发射是突发式的，实际电源要按 ≥200mA 设计（原厂也是这么写）。

### 1.3 引脚定义（表 5 精简）

| 脚 | 名称 | 作用 | 可否悬空 / 本项目接法 |
|---|---|---|---|
| 1 | EXTON | 唤醒期间使能外部器件，睡眠时关闭；可控制外部 DC-DC | 输出脚，未用可 NC；电气参数未给 |
| 2 | WAKEUP | 高电平把 DW3000 从 SLEEP/DEEPSLEEP 唤醒 | **不用时必须接地**；本项目接 PB10 |
| 3 | RSTN | 低有效复位，等效一次掉电重启 | 可由外部开漏下拉；**明确"不能由外部电源上拉"**；本项目接 PB1 |
| 4 | IO7 | GPIO7 / SYNC（外部同步输入） | 不用可作普通 IO（内部下拉） |
| 5 | VDD | 1.8–3.6 V | 接 3V3 |
| 6,7 | VCC | 2.5–3.6 V | 接 3V3 |
| 8,16,24 | GND | 地 | — |
| 9 | IO6 | GPIO6 / EXTRXE / **SPIPHA**：上电瞬间作 SPI 相位选择，之后才是普通 IO | **上电电平决定 SPI 相位** |
| 10 | IO5 | GPIO5 / EXTTXE / **SPIPOL**：上电瞬间作 SPI 极性选择 | **上电电平决定 SPI 极性** |
| 11 | IO4 | GPIO4 / EXTPA（外部 PA 使能） | 可悬空（内部下拉） |
| 12 | IO3 | GPIO3 / TXLED | 可悬空 |
| 13 | IO2 | GPIO2 / RXLED（原文误写 TXLED） | 可悬空 |
| 14 | IO1 | GPIO1 / SFDLED | 可悬空 |
| 15 | IO0 | GPIO0 / RXOKLED | 可悬空 |
| 17 | CSN | SPI 片选，低有效；也可作唤醒信号 | 内部上拉 |
| 18/19/20 | MOSI / MISO / CLK | SPI 数据入 / 数据出 / 时钟 | 接 SPI1 |
| 21,23 | NC | 空脚 | — |
| 22 | IRQ | GPIO8 / IRQ，默认高有效 | **SLEEP/DEEPSLEEP 时浮空，建议外部 100kΩ 下拉**，否则误触发中断；本项目接 PB0 |

补充（表 5 注 1）：除 SPICSn 内部上拉外，所有 GPIO 都有软件可控内部下拉，阻值随 VDD 在 10kΩ(1.8V)–30kΩ 之间变化。

### 1.4 射频、天线、尺寸、信道

| 项目 | 数值 | 出处 |
|---|---|---|
| 天线形式 | **板载全向陶瓷天线**（onboard ceramic antenna），不是 PCB 天线、不是 IPEX | 规格书特性页 + FAQ「全向陶瓷天线」 |
| 模块尺寸 | 23.0 × 13.0 × 2.5 (±0.2) mm | 规格书机械尺寸 |
| 封装 | SMD-24 | 规格书 |
| 工作温度 | −40 ~ +85 °C | 规格书 |
| 信道 | CH5 中心 6489.5/6489.6 MHz；CH9 中心 7987.2 MHz；带宽 499.2 MHz | 规格书表 |
| 速率 | 850 kbps 与 6.8 Mbps | 规格书 |
| 标准 | IEEE 802.15.4-2015、802.15.4z BPRF | 规格书 |
| 定位精度 | 10 cm | 规格书 |
| 加密 | 硬件 AES-256 | 规格书 |
| 布局要求 | 模块置于板边、天线区伸出或挖空、远离金属与高频器件；DC-DC 纹波 ≤30 mV；3.3V 端口建议 ESD；GPIO 串 10–100Ω | 规格书布局章节 |

### 1.5 BU03 部分"未查到"（不猜）

| 参数 | 状态 | 哪份文档能定论 |
|---|---|---|
| SPI 最高时钟 | **未查到**（BU03 规格书只写 "Support SPI interface"，无频率） | Qorvo DW3000 Datasheet 的 SPI timing 章节 |
| 是否内置 38.4 MHz 晶振 / 是否需外部时钟 | **未查到**（规格书全文无 "38.4"、"crystal"、"XTAL" 字样；只能从"24 脚里没有任何参考时钟输入脚"推断参考时钟在模块内部） | Qorvo DW3000 Datasheet + BU03 模块原理图（安信可未公开） |
| EXTON 电气参数（VOH/VOL/驱动能力） | **未查到** | DW3000 Datasheet 的 GPIO 直流特性表 |

---

## 2. ME6211C33M5G-N

### 2.1 关键参数（ME6211C33 列，Ver07 p.5）

| 参数 | 数值 | 条件 |
|---|---|---|
| 输入电压范围 | 2.0 – 6.0 V（极限 6.5 V） | 特性页 / 极限参数 |
| 最大输出电流 | **500 mA** | VIN = VOUT+1V |
| 输出电压 | 3.3 V ±2% | IOUT=30mA |
| 压差 | **120 mV @100mA；260 mV @200mA** | VDIF1 / VDIF2 |
| 静态电流 Iq | **55 µA**（typ） | VIN=VOUT+1V |
| 关断电流 | 0.1 µA | VCE=0V |
| CE 高电平（启动） | ≥1.0 V | VCEH |
| CE 低电平（关断） | ≤0.7 V | VCEL |
| PSRR | 70 dB @1kHz | — |
| 输出噪声 | 50 µVrms | 300Hz–50kHz |
| 封装 | SOT-23-5（型号里的 M5） | 选型指南 |

型号拆解（选型指南 p.1）：ME6211 **C**（C=有使能）**33**（3.3V）**M**（SOT-23）**5**（5 脚）**G**（环保标识）。后缀 **"-N" 未在数据手册中定义**，无法从手册确认其含义（可能是封装/编带批次后缀），采购时应向微盟确认。

### 2.2 300mA / 500mA 下的压差：**未查到**

数据手册只给到 200mA（VDIF2=260mV），第 8 页"压差－输出电流"曲线**横轴到 200mA 就结束**，500mA 只出现在"最大输出电流"这一行。所以：

- 300mA、500mA 的 dropout **没有规格值**，本笔记不写估算值当结论。
- 若要定论：向 Microne 索取 ME6211 完整特性曲线（或实测 VIN 降到 VOUT×98% 的临界点）。

对本项目直接有用的推论（用 260mV@200mA 这一档）：UWB 收/发时 3V3 负载约 60–90mA，压差按 100–150mV 估即可；但启动瞬时 176mA 时压差接近 260mV，**这是 3V3 瞬态跌落的主因之一**。

### 2.3 CE 脚逻辑

- CE ≥1.0V 启动，≤0.7V 关断，中间是未定义区（数据手册无施密特说明）。
- CE 不能悬空：典型电路（p.1）把 CE 直接接 VIN。若用 MCU 控制，注意上电默认电平，别让 LDO 处于未定义区。

### 2.4 输出被外部电源倒灌（back-drive）

**数据手册未提及任何反灌保护、反向电流阻断或 output-discharge 功能**（Ver07 全文无 "reverse"、"back"、"discharge" 相关描述）。可确认的只有：

- CE=0 时"输出关断、功耗 <1µA"，但手册没有承诺此时 VOUT 与 VIN 之间是高阻；
- 极限参数只约束 VOUT ≤ VSS−0.3 ~ VIN+0.3 V，**没有给出反向电流额定**。

工程结论（属于判断，不是手册值）：PMOS 调整管的体二极管在 VOUT>VIN 时存在 VOUT→VIN 通路，靠 LDO 自身不能保证阻断。本项目 VIN 由电池经 SS14 提供、3V3 只由该 LDO 产生，正常不会倒灌；但若板上另有 3V3 源（调试器、标签板反供电），必须外加理想二极管/肖特基或串联器件。要定论需 Microne 的 application note 或实测。

---

## 3. WS2812B-2020

型号全称 **WS2812B-2020-V6**，数据手册 V1.4（[PDF](https://www.world-semi.com/downloads/datasheets/en/ws2812b-2020-v6-1.0.pdf)）。

### 3.1 电气参数

| 参数 | 数值 | 出处/条件 |
|---|---|---|
| VDD（绝对最大） | **+3.3 ~ +5.3 V** | p.3 Absolute Maximum Ratings |
| 3.3V 供电 | 特性页明确 "3.3V power supply is supported" | p.1 |
| VIH | **min 0.55×VDD**，max VDD+0.7 V | p.3，条件 VDD=5V |
| VIL | max 0.7 V（min −0.3 V） | p.3 |
| 单通道工作电流 | 12 mA | p.1/p.4 |
| 单颗总电流（全白） | 约 36 mA（3×12mA） | 由 12mA/通道推算 |
| 静态电流 | ≤1 µA | p.3 |
| 数据速率 | 800 kbps（手册另写 FMAX min 600 kbps） | p.1/p.3 |
| 时序 | T0H 220–380ns，T1H 580–1000ns，T0L/T1L 580–1000ns，RES >280µs | p.4 |
| 刷新率 | 2 kHz | p.1 |

### 3.2 VDD=3.7V / 4.2V 时的 VIH

VIH 是 **0.55×VDD** 的比例阈值，直接算：

| VDD | VIH(min) = 0.55×VDD | 3.3V MCU 驱动余量 |
|---|---|---|
| 3.7 V | **2.035 V** | 3.3V > 2.035V，余量 1.26V |
| 4.2 V | **2.310 V** | 3.3V > 2.310V，余量 0.99V |
| 5.0 V | 2.750 V | 3.3V > 2.75V，余量 0.55V |
| 3.3 V | 1.815 V | 余量 1.49V |

结论：**3.3V MCU 直驱在电平上是够的**（即使 LED 供 5V，也有 0.55V 余量）；WS2812B-2020 不是那种必须电平转换的 5V-only 器件。真正的问题在供电（见下）。

### 3.3 3.3V 直驱可靠吗？——电平可以，供电不行

- 电平：按上表，3.3V 高电平在 VDD 3.3–5.3V 全范围内都高于 VIH(min)，**不需要电平转换**。
- 供电：VDD 绝对最大额定下限就是 **3.3V**。本项目把 VDD 接 VIN（=VBAT−SS14 压降），只要 VBAT 低于约 3.69V（3.3V+0.39V 二极管压降），LED 就掉出规格；掉出后表现为颜色漂移、闪烁、末级不亮，而不是"勉强能用"。
- 另外注意：数据手册的 VIH/VIL 表是在 VDD=5V 下测的，比例阈值虽是设计定义，但 3.3V 供电下的时序容差厂家没有单独给表。

### 3.4 去耦与数据线串阻

- 去耦：数据手册典型应用电路（p.5）明确「C1 is the filter capacitor of the LED's VDD pin, **C1=100nF**」，**每颗 LED 一颗 100nF**，这是手册给的唯一去耦要求。
- 数据线串阻：**数据手册未给**（全文无 "series resistor"、无 R 值建议）。工程上常加 33–100Ω 抑制振铃，但这属于经验值，不是本手册的规格；本笔记不把它写成"原厂推荐"。
- 级联：DO→下一颗 DI 直连，靠内部整形；PCB 上长走线建议按传输线处理（手册未涉及）。

---

## 4. MC096GW 0.96" OLED 模块

来源为模组厂 LCDWiki 的产品页（[页面](https://www.lcdwiki.com/zh/0.96inch_OLED_Module_MC096GX)），**不是** OLED 玻璃或驱动 IC 的原厂手册，注意证据等级。

| 项目 | 数值 | 出处 |
|---|---|---|
| 驱动 IC | **SSD1315** | 模块页"产品参数" |
| 分辨率 | 128×64 | 模块页 |
| 尺寸 | 0.96 英寸；模块 27.3×27.8 mm；AA 21.744×10.864 mm | 模块页 |
| 接口 | IIC（4 pin：GND / VCC / SCL / SDA） | 模块页 |
| 工作电压 | **3.3 V / 5 V**（VCC 3.3–5V） | 模块页 |
| 逻辑电平 | 兼容 3.3V 与 5V，无需电平转换 | 模块页 |
| I2C 从地址 | **0x78 或 0x7A（8 位写法）→ 7 位 0x3C 或 0x3D**，由板上电阻位置选择 | 模块页"IIC 从设备地址选择" |
| 工作电流 | 页面只给"正常显示 0.06W"（≈18mA@3.3V，本笔记换算），并注明"功耗 待定" | 模块页 |
| 工作温度 | −20 ~ +60 °C | 模块页 |

### 4.1 模块自带上拉吗？——**有**

模块页"硬件原理图"直接链接的 PDF（[MC096 系列原理图](https://www.lcdwiki.com/res/MC096VX/0.96inch-OLED-MC096VX-schematic-diagram.pdf)）中：

- **SDA、SCL 各有一颗 4.7kΩ 上拉到模块内部 VCC3.3**（R1、R2）；
- RESET 另有 4.7kΩ 上拉（R3）；
- 板上 J1 跳线选择"外部 VCC 5V 时断开 / 3.3V 时短接"，即模块自带 3.3V 稳压（5V 供电时）。

所以：**本项目的 OLED 不需要外部上拉**（与网表"无外部上拉"一致，不是缺陷）。但要注意两点：

1. 上拉挂在**模块自己的 3.3V 轨**上；若模块用 5V 供电且内部稳压工作，上拉仍是 3.3V，对 3.3V MCU 安全。
2. 若模块被换成"无上拉"的裸屏版本，I2C 总线就完全没有上拉 → 开漏输出无法拉高，总线恒为低，表现为"扫描不到任何地址"。这是"无外部上拉会怎样"的标准答案。

### 4.2 未查到

- **SSD1315 原厂数据手册未取得**（Solomon Systech 站点/镜像均未成功下载），因此"驱动 IC 自身的工作电流、I2C 时序上限、电荷泵要求"无法引用原厂值。模块页只给 0.06W 与"功耗 待定"。
- 能定论的文档：Solomon Systech **SSD1315** datasheet（DC Characteristics 的 I_SSD、以及 I2C 时序表）。

---

## 5. STM32F103C8T6

来源：ST DS5319 Rev 20（[PDF](https://www.st.com/resource/en/datasheet/stm32f103c8.pdf)）表 5 引脚定义、表 43 SPI 特性、图 31 复位电路；以及 RM0008（[PDF](https://www.st.com/resource/en/reference_manual/rm0008.pdf)）AFIO 重映射表。

### 5.1 本项目相关引脚的复用与 5V 容忍

| 引脚 | 5V 容忍 | 复用功能 | 本项目用途 / 注意 |
|---|---|---|---|
| PA3 | **否**（表 5 I/O level 为 "-"） | USART2_RX / ADC12_IN3 / TIM2_CH4 | WS2812B DIN。3.3V 电平，安全；但**不能接 5V** |
| PA4 | 否 | SPI1_NSS / USART2_CK / ADC12_IN4 | BU03 CSN |
| PA5 | 否 | SPI1_SCK / ADC12_IN5 | BU03 CLK |
| PA6 | 否 | SPI1_MISO / ADC12_IN6 / TIM3_CH1 | BU03 MISO |
| PA7 | 否 | SPI1_MOSI / ADC12_IN7 / TIM3_CH2 | BU03 MOSI |
| PA9 | **是（FT）** | USART1_TX / TIM1_CH2 | 标签板 UART TX |
| PA10 | **是（FT）** | USART1_RX / TIM1_CH3 | 标签板 UART RX |
| PB0 | 否 | ADC12_IN8 / TIM3_CH3 | BU03 IRQ |
| PB1 | 否 | ADC12_IN9 / TIM3_CH4 | BU03 RSTN |
| PB10 | 是（FT） | **I2C2_SCL** / USART3_TX | BU03 WAKEUP（**与硬件 I2C2 冲突**） |
| PB11 | 是（FT） | **I2C2_SDA** / USART3_RX | 空闲 |
| PB12 | 是（FT） | SPI2_NSS / **I2C2_SMBA** / USART3_CK / TIM1_BKIN | 网表标"OLED SCL" |
| PB13 | 是（FT） | SPI2_SCK / USART3_CTS / TIM1_CH1N | 网表标"OLED SDA" |
| NRST | — | 复位 | 100nF 对地 |

FT 的定义见表 5 脚注 2（5V tolerant）；脚注 3 补充：要承受高于 VDD+0.3V 的电压，必须关闭该脚的内部上拉/下拉。绝对最大额定：5V 容忍脚输入范围 VSS−0.3 ~ VDD+4.0V。

### 5.2 **硬伤：PB12/PB13 不是 I2C2**

- DS5319 表 5：PB12 = SPI2_NSS / **I2C2_SMBA**（SMBA 是 SMBus 告警，不是 SCL）；PB13 = SPI2_SCK。**I2C2_SCL/SDA 只在 PB10/PB11**。
- RM0008 的 AFIO_MAPR 重映射位只有 SPI1、I2C1、USART1/2/3、TIM1/2/3/4、CAN、PD01；全文 grep "I2C2_REMAP" 无命中 → **F103 的 I2C2 不可重映射**。
- 且 PB10 在本板已作 BU03 WAKEUP → 硬件 I2C2 与 BU03 控制脚冲突。
- 因此网表里的"OLED 走 I2C2(PB12/PB13)"实际只能是 **GPIO 模拟 I2C（bit-bang）**，或网表标注错误。软件 I2C 在 100kHz 下驱动 SSD1315 完全可行，但**不能调用硬件 I2C2 外设**，代码里也不要开 I2C2 时钟去初始化 PB12/PB13。

### 5.3 SPI1 在 72MHz 下的最高时钟

- DS5319 表 43：**fSCK master mode 最大 18 MHz**（slave 同为 18MHz）。
- SPI1 挂 APB2=72MHz：/4 分频 = **18MHz（合规上限）**；/2 分频 = 36MHz，**超出数据手册规格**，属超频使用，不作推荐。
- 对 BU03：主机 SPI 上限 18MHz，而 DW3000 本身的 SPI 上限（未查到，通常更高）不是瓶颈，**瓶颈在 STM32 这侧**。

### 5.4 NRST 上 100nF 是否合适

**合适。** DS5319 图 31 "Recommended NRST pin protection" 就是 NRST 对地 100nF。相关参数：

- 内部弱上拉 RPU = 30/40/50 kΩ（min/typ/max）；
- VIL(NRST) max 0.8V，VIH(NRST) min 2V，滞回 200mV，滤波脉冲 100ns。

100nF 与 40kΩ 构成 τ≈4µs 的 RC，仍在复位引脚允许范围内（ST 官方推荐值），不需要改。若板上并了复位按键，按键与 100nF 并联即可。

---

## 6. 连接器与二极管

### 6.1 JST 连接器（原厂 eXH / eSH / eGH PDF 第 1 页）

| 系列 | 间距 | 额定电流 | 额定电压 | 接触电阻（初始 / 环境试验后） | 适用线规 | 绝缘电阻 |
|---|---|---|---|---|---|---|
| XH | 2.5 mm | **3 A AC/DC（AWG #22）** | 250 V | **10 mΩ max / 20 mΩ max** | AWG #30–#22 | 1000 MΩ min |
| SH | 1.0 mm | **1.0 A AC/DC（AWG #28）** | 50 V | **20 mΩ max / 40 mΩ max** | AWG #32–#28 | 100 MΩ min |
| GH | 1.25 mm | **1.0 A AC/DC（AWG #26）** | 50 V | **30 mΩ max / 50 mΩ max** | AWG #30–#26 | 100 MΩ min |

线损估算（用初始接触电阻，一对公母 = 2 个接触点）：

| 连接器 | 回路电阻 | 0.3 A 时压降 | 0.5 A 时压降 |
|---|---|---|---|
| XH（2×10mΩ） | 20 mΩ | 6 mV | 10 mV |
| SH（2×20mΩ） | 40 mΩ | 12 mV | 20 mV |
| GH（2×30mΩ） | 60 mΩ | 18 mV | 30 mV |

即：**连接器本身的线损在几十 mV 量级，不是 3V3 跌落的主因**；主因是 SS14 压降 + LDO 压差 + 电池内阻。注意额定电流是按对应线规给出的，用细线（如 SH 配 AWG32）时载流能力还要降。

### 6.2 SS14（Vishay，文档号 98678）

| 参数 | 数值 | 条件 |
|---|---|---|
| IF(AV) | 1.0 A | — |
| VRRM | 40 V | — |
| IFSM | 40 A | 8.3ms 单半波 |
| **VF** | **≤0.5 V @1.0 A** | TJ=25°C（脉冲测试） |
| IR | 0.2 mA @40V（25°C）；6 mA @100°C | — |
| TJ | −55 ~ +150 °C | — |

100mA / 300mA 的压降**数据手册没有表格值**，只有 Fig.3 "Typical Instantaneous Forward Characteristics"（TJ=25°C 曲线）。读该曲线得：

| 电流 | VF（曲线读数，典型值，非规格） |
|---|---|
| 100 mA | 约 0.30 V |
| 300 mA | 约 0.38–0.40 V |
| 1 A | 约 0.55 V（与表格 ≤0.5V 的差异来自"典型 vs 最大"） |

温度趋势（同图）：TJ 越高 VF 越低、−40°C 时更高。所以**低温开机时 SS14 压降更大**，3V3 更早失稳。

---

## 7. 1S 锂离子 / 锂聚合物电池

### 7.1 放电曲线形状（以 Panasonic NCR18650B 为代表，1S 锂离子通用）

数据手册 [Discharge Rate Characteristics](https://www.orbtronic.com/content/NCR18650B-Datasheet-Panasonic-Specifications.pdf)（25°C，充电 CC-CV 4.2V，放电截止 2.50V）：

- 4.2V 满充 → 很快落到 4.0V 附近；
- **3.6–3.5V 是长平台**（0.5C 放电时约在 30%–70% 容量段）；
- 3.2V 以下进入拐膝，2.5–2.7V 迅速放空；
- 放电倍率越大，整条曲线越低（2.0C 比 0.2C 低约 0.3–0.4V）。

### 7.2 3.3V LDO 方案下"何时失去稳压"

稳压条件：VBAT − VF(SS14) − Vdropout(ME6211) ≥ 3.3V。代入手册值（压差用 260mV@200mA 这一档，二极管用曲线读数）：

| 负载 | SS14 压降 | LDO 压差 | **VBAT 临界值** |
|---|---|---|---|
| 100 mA | 0.30 V | 0.12 V | **3.72 V** |
| 200 mA | 0.34 V | 0.26 V | **3.90 V** |
| 300 mA | 0.39 V | 0.26 V（无 300mA 规格值） | **约 3.95 V** |

即：**电池一降到约 3.9V，3V3 就开始跟随电池下滑**（不再是 3.3V）。而 1S 锂电 4.2→3.0V 的曲线里，4.2→3.9V 只占很小一段容量（按 NCR18650B 0.5C 曲线目测 <15%，此项为曲线读数估算）。

掉出稳压后系统不会立刻死：STM32F103 可工作到 2.0V，BU03 的 VDD 下限 1.8V（VCC 下限 2.5V），WS2812B 下限 3.3V（**最先失效的是灯**），OLED 模块 3.3V 供电也会先花屏。但此时"3V3"域已不是 3.3V，所有按 3.3V 设计的时序/电平余量都在缩小。

### 7.3 过放/过充保护与充电的最低要求

**保护（DW01A + 双 NMOS，[数据手册](http://yieternal.com/uploads/admin/20230512/1683861977752.pdf)）**：

| 参数 | 数值（DW01A） |
|---|---|
| 过充检测 | 4.30 V ±50 mV（4.25–4.35V） |
| 过充恢复 | 4.10 V ±50 mV |
| 过放检测 | **2.50 V ±75 mV**（2.425–2.575V） |
| 过放恢复 | 2.90 V ±75 mV |
| 放电过流检测 | 150 mV ±30 mV（跨 CS 电阻） |
| 短路检测 | 1.36 V |
| 静态电流 | 6 µA typ（VDD=3.9V）；待机 1 µA max |

**充电（TP4056，[数据手册](https://dlnmh9ip6v2uc.cloudfront.net/datasheets/Prototyping/TP4056.pdf)）**：

- 固定 4.2V 充电电压（±1.5%），CC/CV；
- 充电电流由 PROG 电阻设定，最大 1A；带热调节（限 die 温度）；
- 涓流阈值约 2.9V（VBAT 低于此值用 130mA 级涓流）；
- TEMP 脚可接 NTC（45%/80% VIN 窗口），不接需按手册处理。

**最低要求（针对本板）**：

1. 必须有独立保护板（DW01A 或同级），因为 3.3V LDO 在 3.9V 就失效，**不能靠 LDO 自身当"低电保护"**；
2. 充电必须恒压 4.2V + 限流，且充电时若同时给负载供电，要确认充电 IC 与系统负载的回路（TP4056 是线性充电，输入 5V 时发热明显）；
3. 过放保护 2.5V 只是"电芯安全线"，**不是本系统的可用线**——本系统的可用下限是 3.9V（见 7.2）。

---

## 8. 对本项目的含义

1. **BU03 不是"发 AT 就出坐标"的模组**：它只是 DW3000 射频前端 + 陶瓷天线，TWR/PDOA、SPI 驱动、信道配置全部由 STM32F103C8T6 承担。选型时要确认固件工程量（F103C8 只有 64KB Flash / 20KB RAM），并预留调试接口。
2. **3V3 稳压窗口只有 4.2V→约 3.9V**：这是本板最需要正视的架构问题。1S 锂电经 SS14 + ME6211C33 后，只有最上面约 0.3–0.5V 是真正的 3.3V；再往下就是"随电池下滑"。若产品要求"电池用到 3.3V 仍正常"，必须换 buck-boost（如 TPS63020 类）或改用 2S + LDO，不能靠现有 LDO。
3. **峰值电流叠加**：BU03 启动瞬时 176mA + WS2812B 全白 36mA + MCU/OLED 约 30mA ≈ **240mA**，ME6211 的 500mA 够用，但**瞬态**由 SS14 动态电阻 + 电池内阻 + 走线电感决定。3V3 与 VIN 都要留大电容（建议 VIN 侧 ≥100µF 低 ESR + 0.1µF，BU03 的 VCC 脚就近 10µF+0.1µF），否则 UWB 一发射就复位。
4. **OLED 必须用软件 I2C**：PB12/PB13 不是 I2C2（I2C2 只在 PB10/PB11，且不可重映射），而 PB10 已被 BU03 WAKEUP 占用。代码里不要初始化硬件 I2C2；网表注释应改为"软件 I2C"。
5. **SPI1 只能到 18MHz**：72MHz APB2 的 /4 分频。别按 36MHz 写驱动参数；18MHz 对 DW3000 的寄存器访问足够，但大批量读写（如接收缓冲）会成为瓶颈，测距周期要按此估算。
6. **WS2812B 接 VIN 是"电平安全、供电危险"**：VIH=0.55×VDD 在 4.2V 时只有 2.31V，3.3V MCU 直驱没问题；但 VDD 下限 3.3V，电池掉到 3.7V 以下灯就出规格。若必须"电池全程亮灯"，LED 应改接 3V3（但那样 LDO 要扛 36mA 额外负载），或加升压。
7. **BU03 控制脚的三个坑**：
   - IRQ（PB0）在 SLEEP/DEEPSLEEP 会浮空，规格书要求外部 **100kΩ 下拉**，否则误中断；
   - RSTN（PB1）**不能由外部电源上拉**，MCU 驱动时建议开漏 + 上拉到 3V3，或确保上电期间不拉高；
   - WAKEUP（PB10）不用时必须接地，本板由 MCU 驱动，睡眠期间要保持低。
8. **IO5/IO6 上电瞬间是 SPIPOL/SPIPHA**：这两个脚在上电时决定 SPI 极性/相位，之后才是普通 GPIO。若把它们当 LED 或测试点用，上电时被外部拉死会导致 SPI 通信失败——本板 IO0–IO7 全部未用，建议按规格书默认（内部下拉）处理，不要外接上拉。
9. **PA3 不是 5V 容忍**（PA4–PA7 也不是）：WS2812B 若改 5V 供电，DIN 仍是 3.3V 没问题，但**不能把 5V 逻辑直接灌进 PA3**；PA9/PA10 是 FT，标签板的 5V UART 可以直接接。
10. **SS14 的 0.3–0.4V 是"固定开销"**：它让 LDO 的可用窗口再缩 0.3V。若改用理想二极管（如 LM66100）可省下这 0.3V，直接把稳压下限从 3.9V 拉到 3.6V，对 1S 方案是性价比很高的一步。
11. **连接器不是瓶颈**：XH 3A/10mΩ、SH 1A/20mΩ、GH 1A/30mΩ，0.3A 下压降 6–18mV，可忽略；真正要管的是线规与压接质量（SH 用 AWG28 以下时额定电流会降）。
12. **OLED 不需要外部上拉**：模块自带 4.7kΩ 上拉到内部 3.3V（原理图 R1/R2），网表"无外部上拉"是对的。但若换裸屏模组，必须补 4.7kΩ，否则总线恒低、扫不到 0x3C。

---

## 9. 待补清单（本笔记明确未查到的）

| 缺口 | 影响的判断 | 能定论的文档 |
|---|---|---|
| DW3000 SPI 最高时钟 | 主机 SPI 能否 >18MHz（当前被 STM32 限死） | Qorvo **DW3000 Datasheet**（SPI timing） |
| BU03 是否内置 38.4MHz 晶振 | 是否需要外部时钟/TCXO | Qorvo DW3000 Datasheet + BU03 模块原理图 |
| BU03 EXTON 电气参数 | 能否直接驱动外部 DC-DC 使能 | DW3000 Datasheet（GPIO DC characteristics） |
| ME6211 300/500mA dropout | 大负载瞬态跌落估算 | Microne 完整特性曲线或实测 |
| ME6211 back-drive 行为 | 多电源共存时是否需要理想二极管 | Microne application note 或实测 |
| WS2812B 数据线串阻推荐 | EMC/振铃 | WorldSemi 应用笔记（本手册未给） |
| SSD1315 原厂电流/时序 | OLED 功耗预算、I2C 速率上限 | Solomon Systech **SSD1315** datasheet |
| SS14 100/300mA 的规格化 VF | 低压差预算的保守值 | Vishay 只给曲线；要规格值需向 Vishay 索取或实测 |

---

### 附：本笔记的取值规则

- **手册值**：直接引自上述 PDF，标明表号/页码/条件；不加工。
- **计算值**：写明公式与代入的数（如 VBAT 临界值 = 3.3 + VF + Vdropout），可复算。
- **曲线读数**：明确写"曲线读数，非规格值"（SS14 的 100/300mA、NCR18650B 的容量占比）。
- **未查到**：一律不填数字，写清哪份文档能定论。
