# -*- coding: utf-8 -*-
"""从嘉立创 EDA 实读数据生成 layout-planner 项目 JSON（UWB 标签节点板 V1.0）。

坐标：EDA 用 mil、y 向下；页面用 mm、原点在板框左下角、y 向上。
尺寸：主件取封装标称值，片阻片容按 0603（1.6 x 0.8 mm）。
引脚组：按网络归组，边取该组焊盘的主导边，pos 为该组焊盘在边上的归一化均值。
所有 R/C/Y1 都写 pinned=true，页面打开就是当前真实摆位，不会被自动挪走。
"""
import json, math, os, sys

MIL = 0.0254
BX0, BY0 = 0.8121, 0.9833          # 板框左上角（mil）
W_MIL, H_MIL = 1575.0, 2360.0

def mm_x(x_mil): return (x_mil - BX0) * MIL
def mm_y(y_mil): return (y_mil - (BY0 - H_MIL)) * MIL   # 板框下边缘为 y=0，向上为正

# ref, x_mil, y_mil, rot, side, w, h, z, role, shape, label
COMP = [
    ("U1",   805.81, -1174.02,   0, "top", 7.0, 7.0, 1.6, "mcu",       "qfn",    "STM32F103C8T6"),
    ("U2",   790.81,  -319.02,   0, "top", 13.0, 23.0, 2.5, "rf_module", "module", "BU03 DW3000"),
    ("U5",  1110.81, -1984.02,  90, "top", 3.0, 2.0, 0.8, "dcdc",      "dfn",    "TPS63802"),
    ("L1",  1110.81, -1844.02,   0, "top", 2.0, 1.6, 1.0, "inductor",  "inductor", "2.2uH"),
    ("Y1",   790.81, -1644.02,   0, "top", 5.0, 3.2, 1.0, "other",     "module", "8MHz HSE"),
    ("OLED1",790.81,  -739.02,   0, "top", 27.8, 27.3, 3.5, "other",    "module", "0.96 OLED"),
    ("CN1",  785.81, -2234.02,   0, "top", 8.0, 6.0, 2.0, "connector",  "fpc",    "5V/UART 4P"),
    ("CN2",  730.81, -2159.02,  90, "bottom", 6.0, 8.0, 3.0, "connector", "header", "MX1.25 2P"),
    ("SW2", 1095.81, -2264.02, 180, "bottom", 8.0, 4.0, 2.0, "button",   "button", "电源开关"),
    ("H2",   100.81, -1309.02,  90, "top", 10.2, 2.5, 8.5, "connector",  "header", "SWD 4P"),
    ("U4",    85.81,  -664.02,  90, "top", 7.0, 3.0, 2.0, "button",     "button", "拨动开关"),
    ("NREST",340.81, -1889.02, 180, "top", 4.0, 2.9, 2.0, "button",     "button", "复位键"),
    ("3V3",  775.81, -1849.02, 180, "top", 1.6, 0.8, 0.6, "led",        "led",    "电源灯"),
    ("LED2",1465.81,  -904.02, -90, "top", 2.0, 2.0, 1.0, "led",        "led",    "WS2812B"),
]

# 片阻片容（全部 0603）
PASSIVE = {
    "C5": (1460.81, -1059.02, 180), "C2": (1230.81, -1979.02, -90),
    "R8": (1210.81, -189.02, 180),  "C14": (1180.81, -1464.02, 90),
    "R1": (775.81, -1934.02, 180),  "C9": (725.81, -909.02, 180),
    "R6": (1175.81, -2204.02, 180), "R7": (1175.81, -2129.02, 0),
    "C13": (1085.81, -1464.02, 90), "C1": (990.81, -1979.02, 90),
    "C7": (995.81, -1649.02, -90),  "R3": (1035.81, -2129.02, 0),
    "C10": (1045.81, -964.02, -90), "R9": (370.81, -129.02, 0),
    "C15": (370.81, -299.02, 0),    "C16": (370.81, -389.02, 0),
    "R2": (315.81, -584.02, 180),   "C12": (505.81, -1284.02, 0),
    "R5": (505.81, -1204.02, 180),  "C11": (615.81, -1419.02, 0),
    "R4": (550.81, -1939.02, 0),    "C8": (550.81, -1849.02, 0),
    "C6": (585.81, -1649.02, 90),
}

HOLES_MIL = [("SCREW1", 155.81, -154.02), ("SCREW2", 1418.96, -148.87),
             ("SCREW3", 168.65, -2203.87), ("SCREW4", 1418.33, -2198.87)]

# 贴板边器件：开口朝向（局部边）
EDGE_FACE = {"CN1": "S", "CN2": "E", "SW2": "N", "H2": "N"}

NET_CLASS = {
    "3V3": "power", "VIN": "power", "$1N600": "power", "$1N602": "power",
    "$1N603": "power", "$1N522": "power",
    "SPI_CLK": "bus", "SPI_MOSI": "bus", "SPI_MISO": "bus", "SPI_CSN": "bus",
    "UART_TX": "bus", "UART_RX": "bus", "SDA": "bus", "SCL": "bus",
    "HSE_IN": "clock", "HSE_OUT": "clock",
}
SAT_KIND = {
    "C6": "xtal_load", "C7": "xtal_load", "Y1": "crystal",
    "C1": "dcdc_cap", "C2": "dcdc_cap", "C5": "bulk",
    "R6": "divider", "R7": "divider",
    "R8": "pull", "R9": "pull", "R1": "pull", "R2": "pull", "R3": "pull",
    "R4": "pull", "R5": "pull",
}

def load(fn):
    s = open(fn, encoding="utf-8").read()
    return json.loads(s[s.find('{"ok"'):])["value"]

pads_by_des = {}
for row in load(sys.argv[1] if len(sys.argv) > 1 else r"C:/Users/Administrator/AppData/Local/Temp/p12.json")["rows"].split(";"):
    if not row: continue
    d, cl, num, net, pl, x, y, paddef, pt, hole = row.split("|")
    parts = paddef.split("/")
    pads_by_des.setdefault(d, []).append(
        dict(num=num, net=net, x=float(x), y=float(y), w=float(parts[1]), h=float(parts[2])))

def body_pins(ref, cx, cy, w, h, rot):
    """按网络归组，边取主导边，pos 为边上的归一化均值。"""
    ps = pads_by_des.get(ref, [])
    a = -math.radians(rot)
    ca, sa = math.cos(a), math.sin(a)
    groups = {}
    for p in ps:
        if not p["net"]:
            continue
        dx, dy = (p["x"] - cx) * MIL, (cy - p["y"]) * MIL   # mm, y 向上
        rx, ry = dx * ca - dy * sa, dx * sa + dy * ca       # 反旋到封装本地
        edge = "N" if ry >= abs(rx) * 0.5 and (h / 2 - ry) <= abs(w / 2 - abs(rx)) else None
        # 用"离哪条边更近"判定更稳
        dn, ds, de, dw = h / 2 - ry, ry + h / 2, w / 2 - rx, rx + w / 2
        m = min(dn, ds, de, dw)
        side = "N" if m == dn else "S" if m == ds else "E" if m == de else "W"
        pos = (rx + w / 2) / w if side in "NS" else (h / 2 - ry) / h
        g = groups.setdefault(p["net"], {"side": side, "pos": [], "count": 0, "sides": {}})
        g["pos"].append(pos); g["count"] += 1
        g["sides"][side] = g["sides"].get(side, 0) + 1
    out = []
    for net, g in groups.items():
        side = max(g["sides"], key=g["sides"].get)
        out.append(dict(id=net, side=side, pos=round(sum(g["pos"]) / len(g["pos"]), 3), count=g["count"]))
    return out

def placed(x_mil, y_mil, rot, side):
    return dict(x=round(mm_x(x_mil), 2), y=round(mm_y(y_mil), 2), rot=rot % 360, side=side)

parts, nets_pins = [], {}
for ref, x, y, rot, side, w, h, z, role, shape, label in COMP:
    pins = body_pins(ref, x, y, w, h, rot)
    pt = dict(ref=ref, role=role, label=label, display_name=label,
              w=w, h=h, z=z, shape=shape, sides=[side],
              placementRole="main", pins=pins,
              placed=placed(x, y, rot, side))
    if ref in EDGE_FACE:
        pt["edge"] = True
        pt["edge_face"] = EDGE_FACE[ref]
    if ref == "U2":
        pt["keepout"] = {"N": 0, "S": 3, "E": 3, "W": 3}   # 模组天线朝上边
    if ref == "U5":
        pt["heat_mw"] = 150
    parts.append(pt)
    for p in pins:
        if p["id"] != "GND":
            nets_pins.setdefault(p["id"], []).append([ref, p["id"]])

# 卫星件
mains = {ref: (x, y) for ref, x, y, *_ in COMP}
satellites = []
for ref, (x_mil, y_mil, rot) in PASSIVE.items():
    onets = [p["net"] for p in pads_by_des.get(ref, []) if p["net"] and p["net"] != "GND"]
    kind = SAT_KIND.get(ref, "decoupling")
    if kind == "decoupling" and any(n in ("VIN",) for n in onets):
        kind = "bulk"
    # 归属：网络共用的最近主件
    cand = []
    for mref, (mx, my) in mains.items():
        mnets = {p["net"] for p in pads_by_des.get(mref, []) if p["net"]}
        shared = [n for n in onets if n in mnets]
        d = math.hypot(x_mil - mx, y_mil - my)
        if shared:
            cand.append((d, mref, shared[0]))
    cand.sort()
    parent = [cand[0][1], cand[0][2]] if cand else ["U1", "3V3"]
    satellites.append(dict(ref=ref, kind=kind, parent=parent, w=1.6, h=0.8,
                           value=("100nF" if ref.startswith("C") else "10k"),
                           pinned=True, placementRole="satellite",
                           placementParent=parent,
                           placed=placed(x_mil, y_mil, rot, "top")))
    # nets[].pins 只允许引用 parts 里的位号，卫星件不进网表

nets = []
for name, pins in sorted(nets_pins.items()):
    if name == "GND" or len(pins) < 2:
        continue
    nets.append(dict(name=name, **{"class": NET_CLASS.get(name, "misc")}, width=1, pins=pins))

project = {
    "version": 1,
    "name": "UWB 标签节点板 V1.0",
    "_comment": "由嘉立创 EDA 实读数据生成（2026-11-28）：41 器件、28 网络、板框 40.0x59.9 mm。"
                "主件尺寸取封装标称值，片阻片容按 0603；R/C/Y1 全部 pinned，页面打开即当前真实摆位。"
                "引脚组按网络自动归组，pos 为均值近似。此页用于对比摆法与看拥挤度，不替代 EDA 出图。",
    "board": {
        "outline": {"type": "rect", "w": 40.0, "h": 59.9, "corner_r": 4.0},
        "layers": 2, "thickness": 1.6, "track": 0.15, "space": 0.15, "via_d": 0.45,
        "two_sided": True,
        "holes": [{"x": round(mm_x(x), 2), "y": round(mm_y(y), 2), "d": 3.2} for _, x, y in HOLES_MIL],
        "keepouts": [],
        "mask": "green",
    },
    "parts": parts,
    "nets": nets,
    "satellites": satellites,
    "rules": [],
}

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "node-board-layout-project.json")
with open(out, "w", encoding="utf-8") as f:
    json.dump(project, f, ensure_ascii=False, indent=1)
print("written", out)
print("parts", len(parts), "satellites", len(satellites), "nets", len(nets),
      "holes", len(project["board"]["holes"]))
for p in parts:
    print(" ", p["ref"], p["role"], "pins", len(p["pins"]), "placed", p["placed"])
