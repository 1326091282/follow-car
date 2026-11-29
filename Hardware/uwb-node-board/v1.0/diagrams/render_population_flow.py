# -*- coding: utf-8 -*-
"""按当前装配表位号生成车载锚点/目标标签流程图。每个实线框 = 一个器件；虚线框只做分组。"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
from render_circuit_flow import (
    W, BG, INK, MUTED, POWER, SIGNAL, RF, GRAY,
    C_POWER, C_SIGNAL, C_RF, C_EXT, C_SHARED, C_NOTE,
    draw_box, arrow, label, section, header, footer, font, dashed_line,
)

OUT = os.path.dirname(os.path.abspath(__file__))
os.makedirs(OUT, exist_ok=True)


def group(d, x, y, w, h, title):
    d.rounded_rectangle([x, y, x + w, y + h], radius=16, fill="#FBFDFF")
    for p1, p2 in [((x, y), (x + w, y)), ((x + w, y), (x + w, y + h)),
                   ((x + w, y + h), (x, y + h)), ((x, y + h), (x, y))]:
        dashed_line(d, p1, p2, "#94A3B8", 3, 10, 7)
    d.text((x + 14, y + 8), title, font=font(18, True), fill="#64748B")


def comp(d, x, y, w, h, title, lines=(), color=C_SIGNAL, ts=22, bs=17):
    draw_box(d, x, y, w, h, title, lines, *color, title_size=ts, body_size=bs)


def common_bottom(d, y=1040):
    group(d, 320, y, 360, 160, "时钟 / 复位")
    comp(d, 340, y + 40, 110, 70, "Y1", ["8 MHz", "C6/C7"], C_SIGNAL, 20, 15)
    comp(d, 470, y + 40, 150, 70, "NREST", ["复位按键"], C_SIGNAL, 20, 15)

    comp(d, 720, y + 20, 280, 120, "H2\nSWD 1x4", ["1 3V3 · 2 SWDIO", "3 SWCLK · 4 GND"], C_EXT, 21, 16)
    group(d, 1040, y, 300, 160, "状态指示")
    comp(d, 1060, y + 40, 80, 70, "R1", ["1 k"], C_SIGNAL, 20, 15)
    comp(d, 1150, y + 40, 150, 70, "3V3 LED", ["位号 3V3", "建议 LED1"], C_SIGNAL, 20, 15)

    comp(d, 1380, y + 20, 280, 120, "R8 / R9\n10 k 下拉", ["UWB_IRQ", "UWB_WAKEUP"], C_SIGNAL, 21, 16)


def make_anchor():
    H = 1400
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    header(d, "车载锚点（Anchor）流程图",
           "CN1 5 V → U5 TPS63802 → 3.3 V；U1 经 SPI1 控制 U2；UART 回主控；CH9 对目标标签",
           "车载锚点 population · 当前表位号")

    section(d, 60, 180, "① 电源路径（5 V 输入）", POWER)
    comp(d, 50, 240, 220, 120, "车载主控\n（外部）", ["5 V / GND", "UART 3.3 V"], C_EXT)
    comp(d, 320, 240, 250, 120, "CN1\nSH1.0-4P", ["1 5V · 2 TX", "3 RX · 4 GND"], C_EXT)
    comp(d, 640, 240, 320, 120, "U5\nTPS63802DLAR", ["buck-boost", "3.3 V / 2 A"], C_POWER)
    comp(d, 1010, 265, 110, 70, "3V3", [], C_POWER, 24, 18)

    arrow(d, [(270, 300), (320, 300)], POWER, 5)
    label(d, 295, 272, "5 V", POWER, 17)
    arrow(d, [(570, 300), (640, 300)], POWER, 5)
    arrow(d, [(960, 300), (1010, 300)], POWER, 5)

    # 3V3 bus
    d.line([(1120, 300), (1600, 300), (1600, 580), (400, 580)], fill=POWER, width=7)
    label(d, 900, 550, "3V3（板内）", POWER, 18)
    for x in (500, 1000):
        arrow(d, [(x, 580), (x, 660)], POWER, 5)
        label(d, x + 20, 600, "3V3", POWER, 15)

    # U5 外围
    group(d, 620, 390, 620, 150, "U5 外围（都装；R3 可 DNP）")
    for x, w, t, b in [
        (640, 90, "L1", "0.47 µH"),
        (745, 85, "C1", "10 µF"),
        (845, 85, "C2", "22 µF"),
        (945, 85, "R6", "511 k"),
        (1045, 85, "R7", "91 k"),
        (1145, 75, "R3", "100 k"),
    ]:
        comp(d, x, 430, w, 70, t, [b], C_POWER, 19, 15)
    d.line([(800, 360), (800, 390)], fill=POWER, width=4)
    label(d, 800, 375, "L1/C1/C2/R6/R7", POWER, 14)

    section(d, 60, 620, "② 信号 / 控制 / 射频", SIGNAL)
    comp(d, 50, 690, 220, 150, "车载主控\n（外部）", ["UART 115200 8N1", "3.3 V TTL"], C_EXT)
    comp(d, 320, 660, 440, 330, "U1\nSTM32F103C8T6", [
        "USART1 PA9/PA10",
        "SPI1 PA4–PA7",
        "IRQ PB0 · RSTN PB1",
        "WAKEUP PB10",
        "R8/R9 10 k 下拉",
        "SWD PA13/PA14",
    ], C_SIGNAL)
    comp(d, 860, 660, 340, 330, "U2\nBU03 (DW3000)", [
        "SPI 从机",
        "IRQ / RSTN / WAKEUP",
        "CH9 7987.2 MHz",
        "板载天线",
    ], C_RF)

    arrow(d, [(270, 760), (320, 760)], SIGNAL, 5)
    label(d, 295, 730, "UART\nTX/RX", SIGNAL, 16)
    arrow(d, [(760, 820), (860, 820)], SIGNAL, 5, heads="both")
    label(d, 810, 790, "SPI1", SIGNAL, 18)
    arrow(d, [(1200, 820), (1540, 820)], RF, 5, dashed=True, heads="both")
    label(d, 1370, 790, "CH9 7987.2 MHz\nDS-TWR", RF, 16)
    comp(d, 1540, 700, 300, 220, "目标标签\n（外部器件集合）", ["空口应答", "DS-TWR"], C_RF)

    common_bottom(d, 1040)

    # LED2 说明
    d.rounded_rectangle([1700, 1060, 2070, 1180], radius=12, fill="#F8FAFC", outline="#94A3B8", width=2)
    d.text((1720, 1078), "LED2 / C5", font=font(22, True), fill=MUTED)
    d.text((1720, 1110), "当前图装 WS2812B-2020；", font=font(18), fill=MUTED)
    d.text((1720, 1138), "规格 #1 计划删除。", font=font(18), fill=MUTED)

    # 底部 note
    d.rounded_rectangle([60, 1230, 2140, 1330], radius=14, fill=C_NOTE[0], outline=C_NOTE[1], width=3)
    d.text((80, 1248), "锚点装配边界", font=font(22, True), fill=C_NOTE[2])
    d.text((80, 1280), "装：CN1、U5、U1、U2、R1+3V3 LED、H2、Y1、NREST、R6/R7、R8/R9；DNP：CN2、SW2、OLED1、U4、R2。", font=font(20), fill=C_NOTE[2])
    d.text((80, 1306), "当前图另有 LED2/C5；规格 #1 计划删除。完整位号以装配表为准。", font=font(20), fill=C_NOTE[2])

    footer(d, H)
    img.save(os.path.join(OUT, "anchor-population-flow.png"), "PNG")
    return img


def target_bottom(d):
    group(d, 320, 1050, 360, 150, "时钟 / 复位")
    comp(d, 340, 1090, 110, 70, "Y1", ["8 MHz", "C6/C7"], C_SIGNAL, 20, 15)
    comp(d, 470, 1090, 150, 70, "NREST", ["复位按键"], C_SIGNAL, 20, 15)

    comp(d, 720, 1050, 300, 150, "OLED1\nMC096GW", ["SSD1315 · 3.3 V", "软件 I2C", "模块 4.7k 上拉"], C_SIGNAL, 21, 16)

    group(d, 1040, 1050, 300, 150, "按键")
    comp(d, 1060, 1090, 120, 80, "U4", ["按键"], C_SIGNAL, 19, 15)
    comp(d, 1200, 1090, 110, 80, "R2", ["10 k", "上拉 3V3"], C_SIGNAL, 19, 15)

    comp(d, 1360, 1080, 280, 120, "H2\nSWD 1x4", ["1 3V3 · 2 SWDIO", "3 SWCLK · 4 GND"], C_EXT, 21, 16)

    group(d, 1660, 1050, 300, 150, "状态指示")
    comp(d, 1680, 1090, 80, 70, "R1", ["1 k"], C_SIGNAL, 20, 15)
    comp(d, 1770, 1090, 150, 70, "3V3 LED", ["位号 3V3", "建议 LED1"], C_SIGNAL, 20, 15)

    comp(d, 320, 1220, 280, 120, "R8 / R9\n10 k 下拉", ["UWB_IRQ", "UWB_WAKEUP"], C_SIGNAL, 21, 16)

    d.rounded_rectangle([620, 1220, 980, 1340], radius=12, fill="#F8FAFC", outline="#94A3B8", width=2)
    d.text((640, 1238), "LED2 / C5", font=font(22, True), fill=MUTED)
    d.text((640, 1270), "当前图装 WS2812B-2020；", font=font(18), fill=MUTED)
    d.text((640, 1298), "规格 #1 计划删除。", font=font(18), fill=MUTED)


def make_target():
    H = 1560
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    header(d, "目标标签（Tag）流程图",
           "CN2 1S 电池 → SW2 → U5 TPS63802 → 3.3 V；U1 经 SPI1 控制 U2；OLED/按键为本地人机；CH9 对 3 个锚点",
           "目标标签 population · 当前表位号")

    section(d, 60, 180, "① 电源路径（1S 电池）", POWER)
    comp(d, 50, 240, 250, 120, "1S 电池包\n（含保护板）", ["3.0–4.2 V", "过充/过放/过流"], C_EXT, 21, 16)
    comp(d, 330, 240, 230, 120, "CN2\nMX1.25-2P", ["1/3/4 GND", "2 BAT+"], C_EXT, 21, 16)
    comp(d, 590, 240, 230, 120, "SW2\nMK-12C02-G020", ["整机电源开关", "3 脚 SPDT"], C_EXT, 21, 16)
    comp(d, 850, 240, 320, 120, "U5\nTPS63802DLAR", ["buck-boost", "3.3 V / 2 A"], C_POWER)
    comp(d, 1200, 265, 100, 70, "3V3", [], C_POWER, 24, 18)

    for a, b in [((300, 300), (330, 300)), ((560, 300), (590, 300)),
                 ((820, 300), (850, 300)), ((1170, 300), (1200, 300))]:
        arrow(d, [a, b], POWER, 5)

    # 3V3 bus
    d.line([(1300, 300), (1700, 300), (1700, 580), (400, 580)], fill=POWER, width=7)
    label(d, 1000, 550, "3V3（板内）", POWER, 18)
    for x in (500, 1000):
        arrow(d, [(x, 580), (x, 660)], POWER, 5)
        label(d, x + 20, 600, "3V3", POWER, 15)

    # U5 外围
    group(d, 830, 390, 600, 150, "U5 外围（都装；R3 可 DNP）")
    for x, w, t, b in [
        (850, 85, "L1", "0.47 µH"),
        (950, 80, "C1", "10 µF"),
        (1045, 80, "C2", "22 µF"),
        (1140, 80, "R6", "511 k"),
        (1235, 80, "R7", "91 k"),
        (1330, 80, "R3", "100 k"),
    ]:
        comp(d, x, 430, w, 70, t, [b], C_POWER, 19, 15)
    d.line([(1010, 360), (1010, 390)], fill=POWER, width=4)
    label(d, 1010, 375, "L1/C1/C2/R6/R7", POWER, 14)

    section(d, 60, 620, "② 信号 / 控制 / 射频", SIGNAL)
    # CN1 DNP
    d.rounded_rectangle([50, 690, 270, 810], radius=14, fill="#FEF2F2", outline="#EF4444", width=3)
    d.text((72, 708), "CN1（DNP）", font=font(22, True), fill="#B91C1C")
    d.text((72, 742), "目标标签不装", font=font(17), fill="#B91C1C")
    d.text((72, 770), "无 UART 回传", font=font(17), fill="#B91C1C")

    comp(d, 320, 660, 430, 330, "U1\nSTM32F103C8T6", [
        "SPI1 PA4–PA7",
        "IRQ PB0 · RSTN PB1",
        "WAKEUP PB10",
        "PB12/PB13 软 I2C",
        "SWD PA13/PA14",
    ], C_SIGNAL)
    comp(d, 850, 660, 340, 330, "U2\nBU03 (DW3000)", [
        "SPI 从机",
        "IRQ / RSTN / WAKEUP",
        "CH9 7987.2 MHz",
        "板载天线",
    ], C_RF)

    arrow(d, [(750, 820), (850, 820)], SIGNAL, 5, heads="both")
    label(d, 800, 790, "SPI1", SIGNAL, 18)
    arrow(d, [(1190, 820), (1540, 820)], RF, 5, dashed=True, heads="both")
    label(d, 1365, 790, "CH9 7987.2 MHz", RF, 15)
    comp(d, 1540, 700, 300, 220, "3 个车载锚点\n（外部器件集合）", ["空口测距", "DS-TWR"], C_RF)

    target_bottom(d)

    # U1 底部到人机/调试/下拉
    d.line([(500, 990), (500, 1050)], fill=SIGNAL, width=4)
    label(d, 512, 1012, "OSC", SIGNAL, 14)

    d.line([(600, 990), (600, 1002), (800, 1002), (800, 1050)], fill=SIGNAL, width=4)
    label(d, 700, 980, "I2C", SIGNAL, 14)

    d.line([(650, 990), (650, 1008), (1100, 1008), (1100, 1050)], fill=SIGNAL, width=4)
    label(d, 880, 987, "PB15", SIGNAL, 14)

    d.line([(700, 990), (700, 1012), (1450, 1012), (1450, 1080)], fill=SIGNAL, width=4)
    label(d, 1080, 992, "SWD", SIGNAL, 14)

    d.line([(750, 990), (750, 1016), (1750, 1016), (1750, 1050)], fill=SIGNAL, width=4)
    label(d, 1500, 996, "PA3", SIGNAL, 14)

    d.line([(1000, 990), (1000, 1215), (400, 1215), (400, 1220)], fill=SIGNAL, width=4)
    label(d, 700, 1192, "IRQ / WAKEUP", SIGNAL, 14)

    # 底部 note
    d.rounded_rectangle([60, 1380, 2140, 1480], radius=14, fill=C_NOTE[0], outline=C_NOTE[1], width=3)
    d.text((80, 1398), "目标标签装配边界", font=font(22, True), fill=C_NOTE[2])
    d.text((80, 1430), "装：CN2、SW2、OLED1、U4、R2、U5、U1、U2、R1+3V3 LED、H2、Y1、NREST、R6/R7、R8/R9；DNP：CN1。", font=font(20), fill=C_NOTE[2])
    d.text((80, 1456), "当前图另有 LED2/C5；规格 #1 计划删除。完整位号以装配表为准。", font=font(20), fill=C_NOTE[2])

    footer(d, H)
    img.save(os.path.join(OUT, "target-population-flow.png"), "PNG")
    return img


if __name__ == "__main__":
    make_anchor()
    make_target()
    print("generated", os.path.join(OUT, "anchor-population-flow.png"))
    print("generated", os.path.join(OUT, "target-population-flow.png"))
