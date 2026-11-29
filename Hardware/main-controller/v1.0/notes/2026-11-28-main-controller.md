# 车载主控选型（2026-11-28）

## 需求拆解

按当前跟随小车需求，主控需要同时处理：

- 3 个车载锚点，独立 UART，115200 8N1，主控轮询
- 1 路激光雷达 UART，常见 115200–1 Mbps
- 1 路蓝牙远程连接；建议用 UART 透传模块，不把射频做进主控
- 4 个电机：4 路 PWM + 4 路方向 + 4 路编码器（按 4WD 直流减速电机假设）
- IMU：SPI 优先，I2C 备用
- IPS 显示屏：SPI（ST7789/ILI9341 一类）；如果是 RGB 并口屏，需要 FSMC
- SWD 调试；3.3 V 逻辑；电机/雷达/舵机电源与主控电源分开

## 推荐

**STM32F407VGT6**，LQFP100。

- Cortex-M4F，168 MHz，1 MB Flash，192 KB SRAM
- 6 个 UART：USART1/2/3/6 + UART4/5
- 3 个 SPI、3 个 I2C、2 个 CAN
- 14 个定时器：TIM1/TIM8 高级，TIM2–5 可做 4 路硬件编码器
- 82 个 GPIO（LQFP100），引脚余量足够
- 3.3 V 供电，生态成熟（CubeMX/HAL/Keil/PlatformIO）

## 为什么是它

1. **UART 数量刚好够，且留一路余量**：3 锚点 + 雷达 + 蓝牙 = 5 路；F407 有 6 路，最后一路可做调试或扩展。F103ZET6 只有 5 路，刚好用满，没有调试/扩展余量。
2. **4 路编码器不抢资源**：TIM2/3/4/5 都能做硬件正交编码器；4 路电机 PWM 用 TIM1 或 TIM8，方向用普通 GPIO。
3. **显示和 IMU 可以分开**：SPI1 给 IMU，SPI2 给 IPS 屏；I2C1/2 备用。F407 的 SPI 速率足够 320×240 屏。
4. **RAM/Flash 有余量**：UWB 三边定位、雷达点云缓冲、显示帧缓冲、协议解析都在片内完成；192 KB SRAM 比 F103 的 64 KB 宽裕得多。
5. **LQFP100 引脚够**：4 电机 + 4 编码器 + 3 UART + 雷达 + 蓝牙 + 屏 + IMU 大约需要 55–65 个 I/O；LQFP64 的 F407RGT6 只有 51 个 I/O，会很紧，不建议。
6. **不把蓝牙集成进主控**：F407 没有射频；外挂 UART 蓝牙模块可以把天线放到远离 UWB/电机的位置，也避免主控被蓝牙协议栈占资源。

## 外设分配建议（示例，最终用 CubeMX 做冲突检查）

| 功能 | 外设 | 说明 |
| --- | --- | --- |
| 锚点 1/2/3 | USART2 / USART3 / USART6 | 115200 8N1，DMA 收发 |
| 激光雷达 | UART4 或 UART5 | 115200–1 Mbps，DMA 环形缓冲 |
| 蓝牙模块 | UART5 或 USART1 | 透传模块；BLE/Classic 按遥控器定 |
| 调试/扩展 | USART1 或 SWO | SWD 必留 |
| IMU | SPI1 | ICM42688/BMI088 一类 |
| IPS 屏 | SPI2 | ST7789/ILI9341；DC/RST/BL 用 GPIO |
| 悬崖检测 | I2C1 PB8/PB9 + 4×XSHUT | 4×VL53L1X；XSHUT 用 PE0/PE1/PC5/PC13 |
| 4 路电机 PWM | TIM1 CH1–CH4 | 外置 H 桥，不要直驱 |
| 4 路编码器 | TIM2/3/4/5 | 硬件正交编码器 |
| 电机方向 | GPIO | 4 路 |
| 电流采样/电池 | ADC1/2/3 | 按需要分配 |

> 注意：USART3 默认 PB10/PB11 与 I2C2 冲突；如果 IMU 用 I2C，改用 I2C1 或换引脚。UART4/5、SPI2、TIM1 的引脚也要用 CubeMX 复核。

## 备选

| 型号 | 何时选 | 代价 |
| --- | --- | --- |
| STM32F405VGT6 | 成本优先；不需要 Ethernet | 与 F407 同 RAM/Flash/主频，外设略少 |
| STM32F446VET6 | 想要更新一代、180 MHz | 512 KB Flash / 128 KB RAM，比 F407 少 RAM |
| STM32F722VET6 | 未来要更多 UART/更高性能 | 更贵，板级设计更复杂 |
| STM32H743VIT6 | 未来加视觉/大量点云 | 明显过杀，功耗/成本高 |
| ESP32-S3-WROOM-1 | 必须板载 BLE/WiFi | 只有 3 个 UART，3 锚点 + 雷达不够；需要 USB/SPI 扩展 |
| STM32F103ZET6 | 极低成本、能接受无 FPU/64 KB RAM | 5 UART 刚好用满，显示/雷达/解算余量小 |

## 蓝牙建议

- **手机 App / BLE 透传**：JDY-33、AT-09/HM-10 一类 UART 透传模块；简单，但 BLE 版本/吞吐有限。
- **需要 BLE 5 / 自定义协议 / WiFi**：ESP32-C3-MINI-1 做协处理器，UART 接主控；主控只跑运动控制。
- **Classic SPP / Android 手柄**：HC-05 一类；iOS 不适用。

蓝牙模块只负责链路，遥控协议、失联保护、急停由主控固件做。

## 已确认（2026-11-28）

- 4 个电机：**直流有刷减速电机 + 编码器**。
- 遥控：**Classic 手柄/遥控器**。

> Classic 这里有一个关键分叉：HC-05 只做 SPP 透传，**不能当 Classic HID Host**。如果手柄是市售 PS4/PS5 一类 Classic HID，HC-05 配不上；要用 F407 的 USB OTG FS 接 USB 接收器/有线，或选明确支持 HID Host 的专用模块。如果是自制遥控器（遥控器里也是 HC-05/SPP），主控 USART1 接 HC-05 即可。

## F407VGT6 引脚分配草案

> 以下是按 LQFP100、SWD 调试、4 路直流有刷 + 4 路编码器、3 锚点 UART、雷达 UART、Classic 蓝牙 UART、SPI IMU、SPI IPS 屏做的**草案**。最终必须在 CubeMX 里做一次冲突检查。

### 电源、时钟、调试

| 功能 | 引脚 | 配置 | 备注 |
| --- | --- | --- | --- |
| HSE 8 MHz | PH0 / PH1 | OSC_IN / OSC_OUT | 8 MHz 无源晶振 |
| 复位 | NRST | NRST | 10k 上拉 + 100nF |
| BOOT0 | BOOT0 | 10k 下拉 | 只跑 Flash |
| SWD | PA13 / PA14 | SWDIO / SWCLK | 不引 SWO，PB3 给编码器 |
| USB OTG FS（可选） | PA11 / PA12 | USB_DM / USB_DP | 商用 HID 手柄可走 USB Host |

### 3 个车载锚点 + 雷达 + 蓝牙

| 功能 | 引脚 | 外设 | 备注 |
| --- | --- | --- | --- |
| 锚点 1 | PA2 / PA3 | USART2_TX / RX | 115200 8N1，DMA |
| 锚点 2 | PB10 / PB11 | USART3_TX / RX | 115200 8N1，DMA |
| 锚点 3 | PC6 / PC7 | USART6_TX / RX | 115200 8N1，DMA |
| 激光雷达 | PC10 / PC11 | UART4_TX / RX | 115200–1 Mbps，DMA |
| Classic 蓝牙 | PA9 / PA10 | USART1_TX / RX | HC-05/SPP；HID 手柄见上方分叉 |
| 备用 | PC12 / PD2 | UART5_TX / RX | 调试/扩展 |

### IMU、显示屏

| 功能 | 引脚 | 外设 | 备注 |
| --- | --- | --- | --- |
| IMU SPI | PA4 / PA5 / PA6 / PA7 | SPI1_NSS / SCK / MISO / MOSI | ICM42688/BMI088 |
| IMU 中断 | PE2 / PE3 | GPIO_EXTI | INT1 / INT2 |
| IPS SPI | PB12 / PB13 / PB14 / PB15 | SPI2_NSS / SCK / MISO / MOSI | ST7789/ILI9341 |
| 屏 DC / RST | PD0 / PD1 | GPIO | 普通输出 |
| 屏背光 | PE5 | TIM9_CH1 | PWM 调光；不需要调光可 GPIO |

### 4 路电机 + 4 路编码器

| 功能 | 引脚 | 外设 | 备注 |
| --- | --- | --- | --- |
| 电机 1–4 PWM | PE9 / PE11 / PE13 / PE14 | TIM1_CH1–CH4 | 20 kHz，外置 H 桥 |
| 电机 1–4 方向 | PE8 / PE10 / PE12 / PE15 | GPIO | DRV8871 类 2 输入/电机 |
| 编码器 1 | PA15 / PB3 | TIM2_CH1 / CH2 | 需关闭 JTAG，保留 SWD |
| 编码器 2 | PB4 / PB5 | TIM3_CH1 / CH2 | PB4 是 NJTRST，关闭 JTAG 后可用 |
| 编码器 3 | PB6 / PB7 | TIM4_CH1 / CH2 | 不占 I2C1 时可用 |
| 编码器 4 | PA0 / PA1 | TIM5_CH1 / CH2 | PA0 是 WKUP，不影响 |
| 电机电流 | PC0–PC3 | ADC123_IN10–13 | 4 路采样，按需要加运放 |
| 电池电压 | PC4 | ADC12_IN14 | 分压后接入 |

> 若用 TB6612 而不是 DRV8871，每路电机要 2 个方向脚 + 1 个 PWM，4 路共 12 根；上表的 PE8/PE10/PE12/PE15 只够 4 根方向，需要再从 PE0–PE4 等空闲脚补 4 根。

### 悬崖检测（4× VL53L1X，2026-11-28 决定）

| 项目 | 连接 / 参数 |
| --- | --- |
| 传感器 | 4× ST VL53L1X ToF，I2C 接口 |
| I2C | I2C1：PB8（SCL）/ PB9（SDA），400 kHz |
| XSHUT | PE0 / PE1 / PC5 / PC13，4 个 GPIO |
| 地址 | 默认 0x29；逐颗上电改为 0x30–0x33 |
| 供电/去耦 | 3.3 V；每颗 100 nF；I2C 上拉 2.2 kΩ 到 3.3 V |
| 可选方案 | TCA9548A I2C 多路复用，省 XSHUT 时序 |
| 安装 | 四个轮子附近，镜头垂直向下，离地 30–50 mm，轮前/轮后 50–80 mm |
| 判定 | 地面距离约 h；`d > h + 30 mm` 连续 2–3 次判悬崖；读数无效按悬崖处理 |
| 安全 | 任一悬崖/碰撞/堵转 → 停车；保险杠和电机电流做冗余 |

> VL53L1X 裸片的供电/IO 电平要按手册核对；建议先用带 3.3 V LDO/电平转换的模块，确认无误后再决定是否用裸片。四颗默认地址相同，XSHUT 时序不能省。

### 人机与预留

| 功能 | 引脚 | 备注 |
| --- | --- | --- |
| 蜂鸣器 | PE6 | TIM9_CH2 可做 PWM |
| 状态 LED | PE7 | 普通 GPIO |
| 用户按键 | PE4 | 到 GND，内部上拉 |
| 悬崖 I2C | PB8 / PB9 | I2C1_SCL / SDA；4×VL53L1X |
| 悬崖 XSHUT | PE0 / PE1 / PC5 / PC13 | 4 路，逐颗改地址 |
| 备用 GPIO | PC14 / PC15 等 | 尽量别用 PC13–PC15 做大电流输出 |

### 使用注意

1. **关闭 JTAG，保留 SWD**：CubeMX 的 Debug 选 Serial Wire，否则 PA15/PB3/PB4 不能给 TIM2/TIM3 编码器。
2. **编码器电平**：PA15/PB3/PB4/PB5/PB6/PB7/PA0/PA1 都是 FT，但模拟模式不耐 5 V；5 V 编码器建议串 100 Ω + 3.3 V 上拉，或加 74LVC245，不要直接依赖 5 V 容忍。
3. **USART3 与 I2C2 冲突**：PB10/PB11 给锚点 2，IMU 用 SPI1，所以不冲突；以后加 I2C2 设备要另找引脚。
4. **USART6 与 TIM3/TIM8 冲突**：PC6/PC7 给锚点 3，所以 TIM3 编码器用 PB4/PB5，不用 PC6/PC7。
5. **TIM1 四路 PWM 同频**：四路电机同频没问题；如果需要四路独立频率，要拆到 TIM1/TIM8，但 TIM8 的 PC6/PC7 已被 USART6 占用。
6. **USB Host 供电**：如果用 USB 手柄接收器，VBUS 要加限流/开关，不要直接从 5 V 母线硬接。

## 仍需确认

1. IPS 屏是 SPI 串口屏，还是 RGB 并口屏？并口要占 FSMC 大量引脚。
2. 激光雷达具体型号/波特率？如果是 1 Mbps 以上，UART+DMA 要单独核。
3. Classic 手柄是自制 SPP 遥控器，还是市售 HID 手柄？前者用 HC-05，后者建议 USB Host。
4. 是否需要 SD 卡、蜂鸣器、舵机、USB 调试？这些会再占引脚。

## 功能逻辑图（XMind）

- `Hardware/main-controller/v1.0/diagrams/main-controller-functions.xmind`：可直接用 XMind 打开
- `Hardware/main-controller/v1.0/notes/2026-11-28-main-controller-functions.md`：同一份内容的 Markdown 大纲
- `Hardware/main-controller/v1.0/diagrams/main-controller-functions.opml`：XMind 打不开 .xmind 时的导入备份

## 来源

- STM32F407VG 产品页：https://www.st.com/en/microcontrollers-microprocessors/stm32f407vg.html
- STM32F407xx datasheet（DS8626）：https://www.st.com/resource/en/datasheet/stm32f407vg.pdf
- STM32F405/407 参考手册 RM0090：https://www.st.com/resource/en/reference_manual/rm0090-stm32f405415-stm32f407417-stm32f427437-and-stm32f429439-advanced-armbased-32bit-mcus-stmicroelectronics.pdf
