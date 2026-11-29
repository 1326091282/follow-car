# -*- coding: utf-8 -*-
from PIL import Image, ImageDraw, ImageFont
import os, math

OUT = os.path.dirname(os.path.abspath(__file__))
os.makedirs(OUT, exist_ok=True)

W, H_ANCHOR, H_TARGET = 2200, 1450, 1540
BG = "#F8FAFC"
INK = "#0F172A"
MUTED = "#475569"
GRID = "#E2E8F0"

FONT_REG = "C:/Windows/Fonts/msyh.ttc"
FONT_BOLD = "C:/Windows/Fonts/msyhbd.ttc"
if not os.path.exists(FONT_REG):
    FONT_REG = "C:/Windows/Fonts/simhei.ttf"
if not os.path.exists(FONT_BOLD):
    FONT_BOLD = FONT_REG

def font(size, bold=False):
    path = FONT_BOLD if bold else FONT_REG
    return ImageFont.truetype(path, size)

C_POWER = ("#FFF4E5", "#E67E22")
C_SIGNAL = ("#EAF2FF", "#2F80ED")
C_RF = ("#E9F9EF", "#27AE60")
C_EXT = ("#F3F4F6", "#6B7280")
C_NOTE = ("#FDECEC", "#C0392B", "#7B241C")
C_SHARED = ("#F5EEF8", "#8E44AD")
POWER = C_POWER[1]
SIGNAL = C_SIGNAL[1]
RF = C_RF[1]
GRAY = C_EXT[1]

def block_height(d, lines, f, spacing=6):
    if not lines:
        return 0
    hs = []
    for line in lines:
        b = d.textbbox((0, 0), line, font=f)
        hs.append(b[3] - b[1])
    return sum(hs) + spacing * (len(lines) - 1)

def draw_lines(d, cx, y, lines, f, fill, spacing=6):
    for line in lines:
        b = d.textbbox((0, 0), line, font=f)
        w = b[2] - b[0]
        h = b[3] - b[1]
        d.text((cx - w / 2 - b[0], y - b[1]), line, font=f, fill=fill)
        y += h + spacing

def draw_box(d, x, y, w, h, title, lines=(), fill=C_SIGNAL[0], outline=C_SIGNAL[1],
             title_size=28, body_size=23, title_color=INK, body_color=MUTED, radius=18):
    # shadow
    d.rounded_rectangle([x + 5, y + 6, x + w + 5, y + h + 6], radius=radius, fill="#E2E8F0")
    d.rounded_rectangle([x, y, x + w, y + h], radius=radius, fill=fill, outline=outline, width=4)
    tf = font(title_size, True)
    bf = font(body_size, False)
    tlines = title.split("\n") if title else []
    th = block_height(d, tlines, tf)
    bh = block_height(d, list(lines), bf)
    gap = 10 if tlines and lines else 0
    total = th + gap + bh
    y0 = y + (h - total) / 2
    if tlines:
        draw_lines(d, x + w / 2, y0, tlines, tf, title_color)
    if lines:
        draw_lines(d, x + w / 2, y0 + th + gap, list(lines), bf, body_color)
    return (x, y, w, h)

def dashed_line(d, p1, p2, color, width=4, dash=14, gap=9):
    x1, y1 = p1
    x2, y2 = p2
    L = math.hypot(x2 - x1, y2 - y1)
    if L == 0:
        return
    ux, uy = (x2 - x1) / L, (y2 - y1) / L
    t = 0
    while t < L:
        e = min(t + dash, L)
        d.line([(x1 + ux * t, y1 + uy * t), (x1 + ux * e, y1 + uy * e)], fill=color, width=width)
        t = e + gap

def arrow_head(d, p_from, p_to, color, size=14):
    x1, y1 = p_from
    x2, y2 = p_to
    ang = math.atan2(y2 - y1, x2 - x1)
    a = math.radians(28)
    p1 = (x2, y2)
    p2 = (x2 - size * math.cos(ang - a), y2 - size * math.sin(ang - a))
    p3 = (x2 - size * math.cos(ang + a), y2 - size * math.sin(ang + a))
    d.polygon([p1, p2, p3], fill=color)

def arrow(d, pts, color, width=4, dashed=False, heads="end", head_size=14):
    for i in range(len(pts) - 1):
        if dashed:
            dashed_line(d, pts[i], pts[i + 1], color, width)
        else:
            d.line([pts[i], pts[i + 1]], fill=color, width=width)
    if heads in ("end", "both") and len(pts) >= 2:
        arrow_head(d, pts[-2], pts[-1], color, head_size)
    if heads == "both" and len(pts) >= 2:
        arrow_head(d, pts[1], pts[0], color, head_size)

def label(d, cx, cy, text, color=INK, size=20, bg=BG, pad=6):
    f = font(size)
    lines = text.split("\n")
    widths, heights = [], []
    for line in lines:
        b = d.textbbox((0, 0), line, font=f)
        widths.append(b[2] - b[0])
        heights.append(b[3] - b[1])
    w = max(widths) + pad * 2
    h = sum(heights) + 6 * (len(lines) - 1) + pad * 2
    d.rounded_rectangle([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], radius=7, fill=bg)
    draw_lines(d, cx, cy - h / 2 + pad, lines, f, color)

def section(d, x, y, text, color):
    d.text((x, y), text, font=font(31, True), fill=color)
    d.rounded_rectangle([x, y + 44, x + 70, y + 49], radius=2, fill=color)

def header(d, title, subtitle, badge):
    d.text((70, 38), title, font=font(50, True), fill=INK)
    d.text((70, 105), subtitle, font=font(24), fill=MUTED)
    # legend
    lx, ly = 1590, 50
    items = [("电源", POWER), ("信号", SIGNAL), ("射频", RF), ("外部", GRAY)]
    for i, (name, c) in enumerate(items):
        yy = ly + i * 36
        if name == "射频":
            d.rounded_rectangle([lx, yy, lx + 34, yy + 16], radius=4, fill="#E9F9EF", outline=c, width=3)
            dashed_line(d, (lx + 6, yy + 8), (lx + 28, yy + 8), c, 3, 5, 4)
        else:
            d.rounded_rectangle([lx, yy, lx + 34, yy + 16], radius=4, fill=c if name != "外部" else "#F3F4F6", outline=c, width=3)
        d.text((lx + 46, yy - 4), name, font=font(21), fill=MUTED)
    # badge
    d.rounded_rectangle([1450, 182, 2130, 224], radius=10, fill="#F5EEF8", outline="#8E44AD", width=2)
    d.text((1480, 191), badge, font=font(21), fill="#4A235A")

def footer(d, h):
    d.line([(70, h - 52), (2130, h - 52)], fill="#CBD5E1", width=2)
    d.text((70, h - 40), "依据：规格 #1（2026-11-23） · 同一块节点板，两种 population matrix · 本图只画 V1 设计边界，不代表最终 PCB 布局",
           font=font(19), fill="#64748B")

def note(d, x, y, w, h, lines, title=None):
    d.rounded_rectangle([x + 4, y + 5, x + w + 4, y + h + 5], radius=14, fill="#E2E8F0")
    d.rounded_rectangle([x, y, x + w, y + h], radius=14, fill=C_NOTE[0], outline=C_NOTE[1], width=3)
    yy = y + 14
    if title:
        d.text((x + 18, yy), title, font=font(24, True), fill=C_NOTE[2])
        yy += 32
    for line in lines:
        d.text((x + 18, yy), line, font=font(22), fill=C_NOTE[2])
        yy += 30

def make_anchor():
    img = Image.new("RGB", (W, H_ANCHOR), BG)
    d = ImageDraw.Draw(img)
    header(d, "车载锚点（Anchor）电路流程",
           "5 V 经 CN1 输入 → buck-boost 3.3 V → STM32 + BU03；UART 回主控，CH9 空口对目标标签",
           "锚点 population · 同一块节点板")

    section(d, 70, 160, "① 电源路径（5 V 输入）", POWER)
    # power chain
    draw_box(d, 60, 230, 240, 130, "车载主控", ["5 V / GND", "UART 3.3 V"], *C_EXT)
    draw_box(d, 360, 230, 260, 130, "CN1 GH1.25-4P", ["5V | GND | TX | RX", "锁扣防呆"], *C_EXT)
    draw_box(d, 680, 230, 210, 130, "输入保护", ["TVS / 过压"], *C_POWER)
    draw_box(d, 950, 260, 110, 70, "VIN", [], *C_POWER, title_size=24)
    draw_box(d, 1110, 220, 310, 150, "U3 buck-boost", ["TPS63802 / TPS63020", "3.3 V / 2 A"], *C_POWER)
    draw_box(d, 1480, 260, 120, 70, "3V3", [], *C_POWER, title_size=24)

    arrow(d, [(300, 295), (360, 295)], POWER, 5)
    label(d, 330, 265, "5 V", POWER, 19)
    arrow(d, [(620, 295), (680, 295)], POWER, 5)
    arrow(d, [(890, 295), (950, 295)], POWER, 5)
    arrow(d, [(1060, 295), (1110, 295)], POWER, 5)
    arrow(d, [(1420, 295), (1480, 295)], POWER, 5)
    label(d, 1600, 250, "3.3 V / 2 A", POWER, 19)
    label(d, 390, 380, "CN1 是唯一供电入口", MUTED, 19)

    # 3V3 bus
    draw_box(d, 500, 590, 1040, 0, "", [], BG, BG)  # no-op placeholder
    d.line([(1540, 330), (1540, 620)], fill=POWER, width=7)
    d.line([(1540, 620), (500, 620)], fill=POWER, width=7)
    label(d, 800, 590, "3V3 电源轨（板内）", POWER, 19)
    arrow(d, [(610, 620), (610, 700)], POWER, 5)
    arrow(d, [(1170, 620), (1170, 700)], POWER, 5)
    label(d, 640, 660, "3V3", POWER, 17)
    label(d, 1200, 660, "3V3", POWER, 17)

    section(d, 70, 660, "② 信号 / 控制 / 射频", SIGNAL)
    draw_box(d, 60, 720, 240, 180, "车载主控", ["UART 115200 8N1", "3.3 V TTL"], *C_EXT)
    draw_box(d, 400, 700, 420, 340, "STM32F103CBT6", [
        "USART1 PA9/PA10",
        "SPI1 PA4–PA7",
        "IRQ PB0 · RSTN PB1",
        "WAKEUP PB10",
        "PA3 状态灯",
        "PB14 角色",
        "SWD PA13/PA14",
    ], *C_SIGNAL)
    draw_box(d, 1000, 700, 340, 340, "BU03 (DW3000)", [
        "SPI 从机",
        "IRQ / RSTN / WAKEUP",
        "CH9 7987.2 MHz",
        "板载天线",
    ], *C_RF)

    # bottom row
    draw_box(d, 400, 1100, 260, 120, "状态灯", ["PA3 + 1 k", "3V3 供电"], *C_SIGNAL, title_size=26, body_size=21)
    draw_box(d, 700, 1100, 300, 120, "PB14 角色跳线", ["1-2 目标 / 2-3 锚点", "禁止悬空"], *C_SHARED, title_size=26, body_size=21)
    draw_box(d, 1040, 1100, 300, 120, "SWD H2", ["3V3 脚 NC", "SWDIO / SWCLK / GND"], *C_EXT, title_size=26, body_size=21)

    # UART
    arrow(d, [(300, 810), (400, 810)], SIGNAL, 5)
    label(d, 350, 780, "UART\nTX/RX 22Ω", SIGNAL, 18)
    # SPI
    arrow(d, [(820, 810), (1000, 810)], SIGNAL, 5, heads="both")
    label(d, 910, 780, "SPI1", SIGNAL, 19)
    # LED / PB14 / SWD
    arrow(d, [(525, 1040), (525, 1100)], SIGNAL, 5)
    label(d, 525, 1070, "PA3", SIGNAL, 18)
    arrow(d, [(820, 1040), (820, 1100)], SIGNAL, 5)
    label(d, 820, 1070, "PB14", SIGNAL, 18)
    arrow(d, [(900, 1040), (900, 1070), (1160, 1070), (1160, 1100)], SIGNAL, 5)
    label(d, 1030, 1048, "SWD", SIGNAL, 18)
    # RF
    arrow(d, [(1340, 810), (1780, 810)], RF, 5, dashed=True, heads="both")
    label(d, 1560, 780, "CH9 7987.2 MHz\nDS-TWR", RF, 18)
    draw_box(d, 1780, 700, 330, 220, "目标标签", ["空口应答", "DS-TWR"], *C_RF)

    note(d, 70, 1270, 2060, 130, [
        "锚点 population：装 CN1 / U3 / STM32 / BU03 / 状态灯 / PB14 / H2；J1、开关、PTC、D1、电池分压、OLED、按键全部 DNP。",
        "CN1 是唯一供电入口；H2-1 为 NC，避免烧录器反灌；不装电池。",
    ], title="锚点变体边界")
    footer(d, H_ANCHOR)
    img.save(os.path.join(OUT, "anchor-circuit-flow.png"), "PNG")
    return img

def make_target():
    img = Image.new("RGB", (W, H_TARGET), BG)
    d = ImageDraw.Draw(img)
    header(d, "目标标签（Tag）电路流程",
           "1S 锂电经保护/开关/PTC/D1 → buck-boost 3.3 V → STM32 + BU03 + OLED；只做空口应答，不接 CN1",
           "目标标签 population · 同一块节点板")

    section(d, 70, 160, "① 电源路径（1S 锂电）", POWER)
    # power chain
    draw_box(d, 50, 230, 230, 130, "1S LiPo", ["3.0–4.2 V", "外置保护板"], *C_EXT)
    draw_box(d, 310, 230, 220, 130, "保护板", ["过充/过放/过流", "外置，不是充电器"], *C_EXT)
    draw_box(d, 570, 230, 220, 130, "J1 XH2.54-2P", ["电池座"], *C_EXT)
    draw_box(d, 830, 230, 180, 130, "电源开关", ["整机断电"], *C_EXT)
    draw_box(d, 1050, 230, 160, 130, "PTC 1 A", ["过流保护"], *C_POWER)
    draw_box(d, 1250, 230, 160, 130, "电池节点", ["分压取样点"], *C_POWER, title_size=25, body_size=20)
    draw_box(d, 1450, 230, 180, 130, "D1 SS14", ["防反接"], *C_POWER)
    draw_box(d, 1670, 260, 100, 70, "VIN", [], *C_POWER, title_size=23)
    draw_box(d, 1780, 220, 300, 150, "U3 buck-boost", ["TPS63802 / TPS63020", "3.3 V / 2 A"], *C_POWER)

    arrow(d, [(280, 295), (310, 295)], POWER, 5)
    arrow(d, [(530, 295), (570, 295)], POWER, 5)
    arrow(d, [(790, 295), (830, 295)], POWER, 5)
    arrow(d, [(1010, 295), (1050, 295)], POWER, 5)
    arrow(d, [(1210, 295), (1250, 295)], POWER, 5)
    arrow(d, [(1410, 295), (1450, 295)], POWER, 5)
    arrow(d, [(1630, 295), (1670, 295)], POWER, 5)
    arrow(d, [(1770, 295), (1780, 295)], POWER, 5)
    label(d, 1280, 385, "PTC 后 / D1 前", MUTED, 18)

    # 3V3 bus
    d.line([(2080, 300), (2080, 620)], fill=POWER, width=7)
    d.line([(2080, 620), (500, 620)], fill=POWER, width=7)
    label(d, 800, 590, "3V3 电源轨（板内）", POWER, 19)
    arrow(d, [(610, 620), (610, 760)], POWER, 5)
    arrow(d, [(1200, 620), (1200, 760)], POWER, 5)
    arrow(d, [(1700, 620), (1700, 720)], POWER, 5)
    label(d, 640, 645, "3V3", POWER, 17)
    label(d, 1230, 645, "3V3", POWER, 17)
    label(d, 1730, 660, "3V3", POWER, 17)

    # battery divider
    draw_box(d, 1100, 450, 300, 100, "R2/R3 100k + C5", ["100 nF → PA1"], *C_SIGNAL, title_size=24, body_size=20)
    arrow(d, [(1330, 360), (1330, 450)], SIGNAL, 4, dashed=True)
    label(d, 1450, 405, "电池真实电压", SIGNAL, 17)
    arrow(d, [(1100, 500), (350, 500), (350, 800), (400, 800)], SIGNAL, 4, dashed=True)
    label(d, 720, 475, "PA1 ADC", SIGNAL, 18)

    section(d, 70, 660, "② 信号 / 控制 / 射频", SIGNAL)
    draw_box(d, 60, 760, 250, 130, "不装 CN1", ["无 UART 回传", "只走空口"], *C_NOTE[:2], title_size=26, body_size=21)
    draw_box(d, 400, 760, 420, 360, "STM32F103CBT6", [
        "SPI1 PA4–PA7",
        "IRQ PB0 · RSTN PB1",
        "WAKEUP PB10",
        "PA1 电池 ADC",
        "PA3 状态灯",
        "PB14 角色",
        "PB12/PB13 软 I2C",
        "SWD PA13/PA14",
    ], *C_SIGNAL)
    draw_box(d, 1000, 760, 340, 360, "BU03 (DW3000)", [
        "SPI 从机",
        "IRQ / RSTN / WAKEUP",
        "CH9 7987.2 MHz",
        "板载天线",
    ], *C_RF)

    draw_box(d, 1500, 720, 300, 160, "OLED MC096GW", ["SSD1315 · 3.3 V", "软件 I2C", "模块 4.7k 上拉"], *C_SIGNAL, title_size=25, body_size=20)
    draw_box(d, 1500, 920, 300, 130, "按键", ["PB15 → GND", "10 k 上拉到 3V3"], *C_SIGNAL, title_size=25, body_size=20)

    # bottom row
    draw_box(d, 400, 1180, 250, 130, "状态灯", ["PA3 + 1 k", "3V3 供电"], *C_SIGNAL, title_size=25, body_size=20)
    draw_box(d, 680, 1180, 280, 130, "PB14 角色跳线", ["1-2 目标 / 2-3 锚点", "禁止悬空"], *C_SHARED, title_size=24, body_size=19)
    draw_box(d, 990, 1180, 280, 130, "SWD H2", ["3V3 脚 NC", "SWDIO / SWCLK / GND"], *C_EXT, title_size=24, body_size=19)

    # SPI
    arrow(d, [(820, 900), (1000, 900)], SIGNAL, 5, heads="both")
    label(d, 910, 870, "SPI1", SIGNAL, 19)
    # OLED
    arrow(d, [(650, 760), (650, 680), (1580, 680), (1580, 720)], SIGNAL, 5)
    label(d, 980, 650, "软件 I2C PB12/PB13", SIGNAL, 18)
    # key
    arrow(d, [(750, 1120), (750, 1140), (1450, 1140), (1450, 985), (1500, 985)], SIGNAL, 5)
    label(d, 1100, 1115, "PB15", SIGNAL, 18)
    # LED / PB14 / SWD
    arrow(d, [(525, 1120), (525, 1180)], SIGNAL, 5)
    label(d, 525, 1150, "PA3", SIGNAL, 18)
    arrow(d, [(820, 1120), (820, 1180)], SIGNAL, 5)
    label(d, 820, 1150, "PB14", SIGNAL, 18)
    arrow(d, [(900, 1120), (900, 1150), (1130, 1150), (1130, 1180)], SIGNAL, 5)
    label(d, 1020, 1135, "SWD", SIGNAL, 18)
    # RF
    arrow(d, [(1340, 900), (1850, 900)], RF, 5, dashed=True, heads="both")
    label(d, 1420, 900, "CH9 7987.2 MHz", RF, 17)
    draw_box(d, 1850, 760, 300, 240, "3 个车载锚点", ["空口测距", "DS-TWR"], *C_RF)

    note(d, 70, 1350, 2060, 150, [
        "目标标签 population：装 J1、开关、PTC、D1、电池分压、OLED、按键、U3、STM32、BU03、状态灯；",
        "CN1 不装，不做 UART 回传；只通过 CH9 空口做 DS-TWR 应答。",
        "电池必须带独立保护板；外部 1S 充电器充电，板上不做充电。",
    ], title="目标标签变体边界")
    footer(d, H_TARGET)
    img.save(os.path.join(OUT, "target-circuit-flow.png"), "PNG")
    return img

if __name__ == "__main__":
    make_anchor()
    make_target()
    print("generated", os.path.join(OUT, "anchor-circuit-flow.png"))
    print("generated", os.path.join(OUT, "target-circuit-flow.png"))