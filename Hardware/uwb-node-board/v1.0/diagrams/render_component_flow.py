# -*- coding: utf-8 -*-
"""器件级电路框图：每个实线框 = 一个器件；虚线框只做同功能器件分组。"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
from render_circuit_flow import (
    W, BG, INK, MUTED, POWER, SIGNAL, RF, GRAY,
    C_POWER, C_SIGNAL, C_RF, C_EXT, C_SHARED,
    draw_box, arrow, label, section, header, footer, note, font, dashed_line,
)

OUT = os.path.dirname(os.path.abspath(__file__))
os.makedirs(OUT, exist_ok=True)


def gnd(d, x, y, color=GRAY):
    d.line([(x - 24, y), (x + 24, y)], fill=color, width=4)
    d.line([(x - 15, y + 8), (x + 15, y + 8)], fill=color, width=4)
    d.line([(x - 7, y + 16), (x + 7, y + 16)], fill=color, width=4)
    d.text((x - 20, y + 24), "GND", font=font(16), fill=MUTED)


def group(d, x, y, w, h, title):
    d.rounded_rectangle([x, y, x + w, y + h], radius=16, fill="#FBFDFF")
    dashed_line(d, (x, y), (x + w, y), "#94A3B8", 3, 10, 7)
    dashed_line(d, (x + w, y), (x + w, y + h), "#94A3B8", 3, 10, 7)
    dashed_line(d, (x + w, y + h), (x, y + h), "#94A3B8", 3, 10, 7)
    dashed_line(d, (x, y + h), (x, y), "#94A3B8", 3, 10, 7)
    d.text((x + 14, y + 8), title, font=font(18, True), fill="#64748B")


def comp(d, x, y, w, h, title, lines=(), color=C_SIGNAL, ts=23, bs=18):
    draw_box(d, x, y, w, h, title, lines, *color, title_size=ts, body_size=bs)


def make_anchor():
    H = 1500
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    header(d, "车载锚点（Anchor）器件级连接",
           "每个实线框是一个器件；5 V 从 CN1 进入，U3 产生 3.3 V，U1 通过 SPI1 控制 U2，UART 回主控",
           "锚点 population · 器件编号以 #2 BOM 为准")

    section(d, 60, 180, "① 电源器件", POWER)
    comp(d, 50, 250, 230, 130, "车载主控\n（外部）", ["5 V / GND", "UART 3.3 V"], C_EXT)
    comp(d, 330, 250, 260, 130, "CN1\nGH1.25-4P", ["1 5V · 2 TX", "3 RX · 4 GND"], C_EXT)
    comp(d, 880, 250, 330, 130, "U3\nTPS63802 / TPS63020", ["buck-boost", "3.3 V / 2 A"], C_POWER)

    # 主控 5V -> CN1
    d.line([(165, 720), (165, 305), (330, 305)], fill=POWER, width=6)
    arrow(d, [(300, 305), (330, 305)], POWER, 5)
    label(d, 305, 278, "5 V", POWER, 18)

    # CN1 -> U3，节点分 D2
    arrow(d, [(590, 305), (880, 305)], POWER, 5)
    label(d, 700, 275, "5 V", POWER, 18)
    d.line([(700, 305), (700, 430)], fill=POWER, width=5)
    comp(d, 610, 430, 180, 100, "D2\nTVS", ["5V / GND", "选装/待定"], C_POWER, 23, 17)
    d.line([(700, 530), (700, 560)], fill=POWER, width=5)
    gnd(d, 700, 570)

    # U3 输出 3V3 母线
    d.line([(1210, 305), (1260, 305), (1260, 620), (420, 620)], fill=POWER, width=7)
    label(d, 900, 590, "3V3（板内）", POWER, 18)
    arrow(d, [(500, 620), (500, 680)], POWER, 5)
    arrow(d, [(1150, 620), (1150, 680)], POWER, 5)
    label(d, 520, 652, "3V3", POWER, 16)
    label(d, 1170, 652, "3V3", POWER, 16)

    section(d, 60, 650, "② 信号 / 控制 / 射频器件", SIGNAL)
    comp(d, 50, 720, 230, 160, "车载主控\n（外部）", ["UART 115200 8N1", "3.3 V TTL"], C_EXT)
    comp(d, 300, 680, 480, 340, "U1\nSTM32F103CBT6", [
        "USART1 PA9/PA10",
        "SPI1 PA4–PA7",
        "IRQ PB0 · RSTN PB1",
        "WAKEUP PB10",
        "PA3 / PB14 / SWD",
    ], C_SIGNAL)
    comp(d, 1000, 680, 360, 340, "U2\nBU03 (DW3000)", [
        "SPI 从机",
        "IRQ / RSTN / WAKEUP",
        "CH9 7987.2 MHz",
        "板载天线",
    ], C_RF)

    # UART 主控 -> U1
    arrow(d, [(280, 800), (300, 800)], SIGNAL, 5)
    label(d, 290, 770, "UART", SIGNAL, 17)

    # SPI1
    arrow(d, [(780, 820), (1000, 820)], SIGNAL, 5, heads="both")
    label(d, 890, 790, "SPI1", SIGNAL, 18)

    # CH9
    arrow(d, [(1360, 820), (1740, 820)], RF, 5, dashed=True, heads="both")
    label(d, 1540, 790, "CH9 7987.2 MHz\nDS-TWR", RF, 17)
    comp(d, 1740, 700, 360, 240, "目标标签\n（外部器件集合）", ["空口应答", "DS-TWR"], C_RF)

    # 底部：状态灯 R1+LED1
    group(d, 300, 1080, 330, 150, "状态指示")
    comp(d, 320, 1120, 100, 80, "R1", ["1 k"], C_SIGNAL, 21, 16)
    comp(d, 445, 1120, 150, 80, "LED1", ["状态灯"], C_SIGNAL, 21, 16)
    d.line([(300, 1020), (300, 1120), (320, 1120)], fill=SIGNAL, width=4)
    d.line([(370, 1120), (445, 1120)], fill=SIGNAL, width=4)
    d.line([(595, 1120), (620, 1120), (620, 1130)], fill=SIGNAL, width=4)
    gnd(d, 620, 1135)
    label(d, 278, 1060, "PA3", SIGNAL, 15)

    # PB14 跳线
    comp(d, 690, 1090, 280, 120, "JP1\nPB14 角色", ["1-2 目标", "2-3 锚点"], C_SHARED, 22, 17)
    arrow(d, [(800, 1020), (800, 1090)], SIGNAL, 4)
    label(d, 810, 1048, "PB14", SIGNAL, 16)

    # SWD
    comp(d, 1030, 1090, 300, 120, "H2\nSWD 1x4", ["3V3 脚 NC", "SWDIO/SWCLK/GND"], C_EXT, 22, 17)
    d.line([(900, 1020), (900, 1052), (1180, 1052), (1180, 1090)], fill=SIGNAL, width=4)
    label(d, 1040, 1028, "SWD", SIGNAL, 16)

    # 时钟（分组，内部仍是独立器件）
    group(d, 1400, 1080, 240, 150, "时钟（就近）")
    comp(d, 1420, 1120, 120, 80, "Y1", ["8 MHz"], C_SIGNAL, 21, 16)
    d.line([(780, 980), (780, 1052), (1400, 1052), (1400, 1120), (1420, 1120)], fill=SIGNAL, width=3)
    label(d, 1080, 1060, "OSC", SIGNAL, 15)

    note(d, 60, 1275, 2080, 135, [
        "装：CN1、D2（选装）、U3、U1、U2、R1+LED1、JP1、H2、Y1（C6/C7 见器件表）；DNP：J1、SW1、F1、D1、R2/R3/C5、OLED1、U4、R6。",
        "CN1 是锚点唯一供电入口；H2-1 为 NC，避免烧录器反灌；不装电池。",
        "D2/F1/SW1/R6 为待定编号；最终器件编号和 BOM 以 #2 T1a 为准。",
    ], title="锚点器件边界")
    footer(d, H)
    img.save(os.path.join(OUT, "anchor-component-flow.png"), "PNG")
    return img


def make_target():
    H = 1540
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    header(d, "目标标签（Tag）器件级连接",
           "每个实线框是一个器件；1S 电池经 J1/SW1/F1/D1 到 U3，U1 通过 SPI1 控制 U2，OLED/按键为本地人机接口",
           "目标标签 population · 器件编号以 #2 BOM 为准")

    section(d, 60, 180, "① 电源器件（1S 锂电）", POWER)
    comp(d, 50, 250, 300, 130, "1S 电池包\n（含保护板）", ["3.0–4.2 V", "过充/过放/过流"], C_EXT, 21, 17)
    comp(d, 380, 250, 210, 130, "J1\nXH2.54-2P", ["电池座"], C_EXT)
    comp(d, 620, 250, 170, 130, "SW1\n电源开关", ["整机断电"], C_EXT, 21, 17)
    comp(d, 820, 250, 150, 130, "F1\nPTC 1 A", ["过流"], C_POWER, 21, 17)
    comp(d, 1000, 250, 160, 130, "D1\nSS14", ["防反接"], C_POWER, 21, 17)
    comp(d, 1190, 250, 330, 130, "U3\nTPS63802 / TPS63020", ["buck-boost", "3.3 V / 2 A"], C_POWER)

    for a, b in [((350, 305), (380, 305)), ((590, 305), (620, 305)), ((790, 305), (820, 305)),
                 ((970, 305), (1000, 305)), ((1160, 305), (1190, 305))]:
        arrow(d, [a, b], POWER, 5)

    # 电池节点 -> 分压
    d.line([(985, 305), (985, 420)], fill=POWER, width=4)
    label(d, 1000, 390, "PTC 后 / D1 前", MUTED, 16)

    # 3V3 母线
    d.line([(1520, 305), (1600, 305), (1600, 692), (460, 692)], fill=POWER, width=7)
    label(d, 1200, 655, "3V3（板内）", POWER, 18)
    for x in (500, 1150, 1650):
        arrow(d, [(x, 692), (x, 720)], POWER, 5)
        label(d, x + 18, 699, "3V3", POWER, 15)

    # 分压组
    group(d, 740, 420, 300, 210, "分压取样")
    comp(d, 760, 460, 100, 65, "R2", ["100 k"], C_SIGNAL, 20, 15)
    comp(d, 760, 555, 100, 65, "R3", ["100 k"], C_SIGNAL, 20, 15)
    comp(d, 900, 555, 100, 65, "C5", ["100 nF"], C_SIGNAL, 20, 15)
    d.line([(985, 420), (985, 440), (810, 440), (810, 460)], fill=SIGNAL, width=4)
    d.line([(810, 525), (810, 555)], fill=SIGNAL, width=4)
    d.line([(810, 540), (950, 540), (950, 555)], fill=SIGNAL, width=4)
    d.line([(810, 620), (810, 640)], fill=SIGNAL, width=4)
    gnd(d, 810, 645)
    d.line([(950, 620), (950, 640)], fill=SIGNAL, width=4)
    gnd(d, 950, 645)
    # PA1
    d.line([(810, 540), (450, 540), (450, 720)], fill=SIGNAL, width=4)
    label(d, 500, 512, "PA1 ADC", SIGNAL, 16)

    section(d, 60, 660, "② 信号 / 控制 / 射频器件", SIGNAL)
    comp(d, 300, 720, 480, 360, "U1\nSTM32F103CBT6", [
        "SPI1 PA4–PA7",
        "IRQ PB0 · RSTN PB1",
        "WAKEUP PB10",
        "PA1 / PA3 / PB14",
        "PB12/PB13 软 I2C",
        "SWD PA13/PA14",
    ], C_SIGNAL)
    comp(d, 1000, 720, 360, 360, "U2\nBU03 (DW3000)", [
        "SPI 从机",
        "IRQ / RSTN / WAKEUP",
        "CH9 7987.2 MHz",
        "板载天线",
    ], C_RF)

    # 目标端不装 CN1：仍画成器件，标 DNP
    d.rounded_rectangle([50, 520, 270, 620], radius=14, fill="#FEF2F2", outline="#EF4444", width=3)
    d.text((70, 540), "CN1（DNP）", font=font(22, True), fill="#B91C1C")
    d.text((70, 572), "目标标签不装", font=font(17), fill="#B91C1C")

    # SPI
    arrow(d, [(780, 840), (1000, 840)], SIGNAL, 5, heads="both")
    label(d, 890, 810, "SPI1", SIGNAL, 18)

    # OLED 软 I2C：走 U2 下方
    d.line([(700, 1080), (700, 1095), (1460, 1095), (1460, 820), (1500, 820)], fill=SIGNAL, width=4)
    label(d, 1430, 950, "I2C", SIGNAL, 15)
    comp(d, 1500, 700, 300, 170, "OLED1\nMC096GW", ["SSD1315 · 3.3 V", "软 I2C", "模块 4.7k 上拉"], C_SIGNAL, 22, 17)

    # 按键组
    group(d, 1500, 930, 300, 150, "按键")
    comp(d, 1520, 970, 120, 80, "U4", ["按键"], C_SIGNAL, 20, 15)
    comp(d, 1660, 970, 110, 80, "R6", ["10 k", "上拉 3V3"], C_SIGNAL, 20, 15)
    d.line([(850, 1080), (850, 1130), (1490, 1130), (1490, 1010), (1500, 1010)], fill=SIGNAL, width=4)
    label(d, 1450, 1060, "PB15", SIGNAL, 15)
    d.line([(1620, 1010), (1660, 1010)], fill=SIGNAL, width=4)
    d.line([(1715, 970), (1715, 945)], fill=POWER, width=3)
    d.line([(1700, 945), (1730, 945)], fill=POWER, width=4)
    label(d, 1715, 925, "3V3", POWER, 14)

    # 底部
    group(d, 300, 1140, 330, 150, "状态指示")
    comp(d, 320, 1180, 100, 80, "R1", ["1 k"], C_SIGNAL, 21, 16)
    comp(d, 445, 1180, 150, 80, "LED1", ["状态灯"], C_SIGNAL, 21, 16)
    d.line([(300, 1080), (300, 1180), (320, 1180)], fill=SIGNAL, width=4)
    d.line([(420, 1180), (445, 1180)], fill=SIGNAL, width=4)
    d.line([(595, 1180), (620, 1180), (620, 1190)], fill=SIGNAL, width=4)
    gnd(d, 620, 1195)
    label(d, 278, 1095, "PA3", SIGNAL, 15)

    comp(d, 690, 1150, 280, 120, "JP1\nPB14 角色", ["1-2 目标", "2-3 锚点"], C_SHARED, 22, 17)
    arrow(d, [(800, 1080), (800, 1150)], SIGNAL, 4)
    label(d, 810, 1108, "PB14", SIGNAL, 16)
    comp(d, 1030, 1150, 300, 120, "H2\nSWD 1x4", ["3V3 脚 NC", "SWDIO/SWCLK/GND"], C_EXT, 22, 17)
    d.line([(900, 1080), (900, 1110), (1180, 1110), (1180, 1150)], fill=SIGNAL, width=4)
    label(d, 1060, 1092, "SWD", SIGNAL, 16)

    # CH9
    arrow(d, [(1360, 900), (1850, 900)], RF, 5, dashed=True, heads="both")
    label(d, 1740, 882, "CH9 7987.2 MHz", RF, 15)
    comp(d, 1850, 780, 300, 240, "3 个车载锚点\n（外部器件集合）", ["空口测距", "DS-TWR"], C_RF, 22, 18)

    note(d, 60, 1345, 2100, 135, [
        "装：J1、SW1、F1、D1、U3、U1、U2、OLED1、U4、R6、R2/R3/C5、R1+LED1、JP1、H2；CN1 DNP；Y1/C6/C7 等就近器件见器件表。",
        "电池保护板在电池侧，不在本板；板上不做充电，必须用外部 1S 充电器。",
        "D2/F1/SW1/R6 为待定编号；最终器件编号和 BOM 以 #2 T1a 为准。",
    ], title="目标标签器件边界")
    footer(d, H)
    img.save(os.path.join(OUT, "target-component-flow.png"), "PNG")
    return img


if __name__ == "__main__":
    make_anchor()
    make_target()
    print("generated", os.path.join(OUT, "anchor-component-flow.png"))
    print("generated", os.path.join(OUT, "target-component-flow.png"))
