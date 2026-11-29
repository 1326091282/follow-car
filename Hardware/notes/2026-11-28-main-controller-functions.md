# UWB 跟随小车 · 主控板功能逻辑（F407VGT6）

> ★ 已有　＋ 本次新增　? 待定/需 CubeMX 复核

## 图例
- ★ 已有功能
- ＋ 本次新增
- ? 待定 / 需 CubeMX 复核

## 01 主控核心 ★
- MCU：STM32F407VGT6 LQFP100
  - 168 MHz / 1 MB Flash / 192 KB SRAM
  - HSE 8 MHz：PH0 / PH1
  - NRST：10k 上拉 + 100nF + 按键
  - BOOT0：10k 下拉，只跑 Flash
  - SWD：PA13 / PA14（关闭 JTAG）
  - 3.3V / VDDA / VBAT 去耦
- 调试与启动
  - SWD 4pin 排针：3.3V / SWDIO / SWCLK / GND
  - BOOT0 跳线可省；只保留 10k 下拉
- 原理图检查
  - 每个 VDD 脚 100nF；再加 4.7–10uF bulk
  - VDDA 磁珠/滤波；AGND 单点接地

## 02 电源与保护 ★
- 输入
  - 主控 5V 输入（与电机电源分开）
  - 电机电源 12V/电池独立入口
- 3.3V 电源
  - 5V→3.3V buck，≥1A
  - 预算：F407 + 屏 + 蓝牙 + IMU + 4×ToF ≈ 0.5A
- 保护
  - 反接保护 / PTC / TVS
  - 急停：硬件切电机电源，GPIO 回读状态
- 地/去耦
  - 星形单点地；电机/雷达/主控分区
  - 电机线、雷达线远离 I2C/SPI
- 采样
  - 电池电压：PC4 ADC
  - 总电流：INA226（可选，I2C）

## 03 跟随定位 UWB ★
- 3× 车载锚点（外部节点板）
  - 锚点 1：USART2 PA2/PA3
  - 锚点 2：USART3 PB10/PB11
  - 锚点 3：USART6 PC6/PC7
  - 115200 8N1 + DMA + CRC
  - 每路 5V / GND / TX / RX；串 22–100Ω + TVS
- 轮询/协议
  - 主控依次轮询 3 个锚点
  - 回 addr / seq / range / status / CRC
  - 超时、丢包、失效 → 安全停车
- 布线与安装
  - 3 锚点 0.6m 等边三角；线束 ≤0.5m
  - 星形地；主控 TX → 锚点 RX（交叉）
  - 5V 负载：每锚点峰值约 0.2A，3 路约 0.6A
- 资源
  - UART：5 用 1 备（UART5 PC12/PD2）

## 04 避障 ★ + ＋
- 2D 激光雷达 ★
  - UART4 PC10/PC11
  - 115200–1Mbps + DMA 环形缓冲
  - 5V 电源 / ESD / 安装高度
- 悬崖检测 ＋ 4× VL53L1X
  - I2C1：PB8/PB9，400kHz
  - XSHUT：PE0 / PE1 / PC5 / PC13
  - 默认地址 0x29；逐颗改 0x30–0x33
  - 上电时序：4×XSHUT 先拉低；逐颗释放→改地址→下一颗
  - XSHUT 由 GPIO 直接驱动；上电默认拉低，避免地址冲突
  - 3.3V；每颗 100nF；I2C 只装一组 2.2k 上拉
  - 可选 TCA9548A 多路复用
  - 安装：轮子四角，离地 30–50mm，前后 50–80mm
  - 阈值：地面 h；悬崖 > h+30mm；连续 2–3 次
  - 读数无效 = 悬崖；任一触发 → 停车
- 保险杠 / 急停 ＋
  - 4× 微动/霍尔 GPIO；RC 消抖
  - 急停：硬件切电机电源 + GPIO 检测
- 扩展 ?
  - 侧后 ToF/超声波预留 I2C/GPIO
- 避障策略
  - 雷达 + ToF + 保险杠 + 电流
  - 任一悬崖/碰撞/堵转 → 停车

## 05 运动控制 ★
- 4× 直流有刷减速电机 + 编码器
- H 桥
  - DRV8871×4 或 TB6612×2
  - PWM：TIM1 CH1–CH4，PE9/PE11/PE13/PE14，20kHz
  - DIR：PE8/PE10/PE12/PE15
  - 故障/电流检测
- 编码器
  - TIM2：PA15/PB3
  - TIM3：PB4/PB5
  - TIM4：PB6/PB7
  - TIM5：PA0/PA1
  - 5V 编码器：100Ω + 3.3V 上拉 / 74LVC245
- 电流/电压
  - PC0–PC3 ADC；采样电阻/INA240；RC 滤波
  - PC4：电池电压
- 保护
  - 电机电源 bulk cap / 续流 / 刹车

## 06 姿态与里程 ★
- IMU：SPI1 PA4–PA7；INT PE2/PE3
- 磁力计 ?：I2C3 或共享 I2C1；远离电机
- 融合：UWB + 编码器 + IMU + 激光雷达
- 安装：车体中心，减振

## 07 人机交互 ★
- IPS：SPI2 PB12–PB15；DC PD0；RST PD1；BL PE5
- 蜂鸣器 PE6；LED PE7；按键 PE4
- 蓝牙：USART1 PA9/PA10（HC-05/SPP）
- USB HID：PA11/PA12（市售手柄）
- 可选：RGB 灯环 / 振动马达

## 08 通信与扩展
- UART5：PC12/PD2 备用
- USB OTG FS：PA11/PA12
- CAN1/CAN2 ?：引脚待 CubeMX
- I2C3 / SPI3 ?：与编码器/UART 冲突，需复核
- 扩展排针：3.3V/5V/GND、UART5、I2C、GPIO
- 测试点：3.3V/5V/GND、UART TX/RX、SWD、电机电流

## 09 原理图分页建议
- Sheet1：MCU / 时钟 / 复位 / SWD
- Sheet2：电源 / 保护 / 3.3V
- Sheet3：UWB 3 路
- Sheet4：雷达 / 蓝牙 / USB
- Sheet5：电机 / 编码器 / 电流
- Sheet6：IMU / 屏 / HMI
- Sheet7：悬崖 / 保险杠 / 急停
- Sheet8：连接器 / 测试点

## 10 设计约束 / 检查
- UART：5 用 1 备；不再加 UART 传感器
- I2C1：4×VL53L1X；地址/上拉/短线
- SPI1/2：IMU/屏；可共享 CS
- JTAG 关闭，SWD 保留；PA15/PB3/PB4 给编码器
- FT ≠ 5V 模拟；编码器加保护
- 电机/雷达/主控电源分开；单点地
- 失效安全：UWB/雷达/蓝牙/低电/堵转/悬崖 → 停车

## 11 连接器 / 对外接口
- UWB 锚点 ×3：4pin 5V/GND/TX/RX；主控 RX/TX 交叉；GH1.25/SH1.0
- 激光雷达：5V/GND/TX/RX；波特率按型号；入口 ESD
- 蓝牙：3.3V/GND/TX/RX；状态/配对脚按模块
- 电机 ×4：2 线电机 + 编码器 5V/GND/A/B；H 桥就近
- IMU：SPI 7pin 3.3V/GND/SCK/MISO/MOSI/CS/INT1/INT2
- IPS：SPI 8pin 3.3V/GND/SCK/MOSI/CS/DC/RST/BL
- VL53L1X ×4：4pin 3.3V/GND/SDA/SCL + 每颗 XSHUT 单独 GPIO
- SWD：4pin 3.3V/SWDIO/SWCLK/GND；只保留 SWD，不引 JTAG
- 电源：主控 5V、电机 12V/电池、急停；大电流与信号分开走
