"""
Tạo keyframes cho các cử động trong data/movements.json.

Cách dùng (tại thư mục gốc của ứng dụng):  python tools/tao_tu_the.py
Yêu cầu: Python 3.9+, numpy, scipy.

- Góc quay: radian, thứ tự Euler XYZ giống Three.js. Trục +X là bên trái cơ thể, +Y lên trên, +Z ra trước.
- Cử động của chân được giải ngược (IK) từ vị trí bàn chân, để bàn chân không trượt hay lún xuống sàn.
- Cử động overhead_reach được chỉnh tay trực tiếp trong JSON, công cụ này không ghi đè.
"""
import json
import math
from pathlib import Path

import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation

# Trùng với SceneView._initKinematicRig: khớp -> (khớp cha, vị trí so với khớp cha)
RIG = {
    'pelvis': (None, (0, 8.70, 0)),
    'torso': ('pelvis', (0, 1.25, 0)),
    'chest': ('torso', (0, 2.50, 0)),
    'neck': ('chest', (0, 2.45, 0)),
}
for side, s in (('right', -1), ('left', 1)):
    RIG.update({
        f'{side}ShoulderGirdle': ('chest', (1.10 * s, 1.45, -0.25)),
        f'{side}UpperArm': (f'{side}ShoulderGirdle', (0.75 * s, 0, -0.05)),
        f'{side}Forearm': (f'{side}UpperArm', (0.45 * s, -2.85, 0)),
        f'{side}Thigh': ('pelvis', (0.85 * s, 0, -0.10)),
        f'{side}Shin': (f'{side}Thigh', (0, -3.70, -0.05)),
        f'{side}Foot': (f'{side}Shin', (-0.05 * s, -3.80, -0.25)),
        f'{side}Toes': (f'{side}Foot', (0.10 * s, -0.60, 1.05)),
    })
SIGN = {'right': -1, 'left': 1}
ANKLE_REST = {'right': np.array([-0.80, 1.20, -0.40]), 'left': np.array([0.80, 1.20, -0.40])}
BALL = np.array([0, -0.60, 1.05])   # cổ chân -> khớp đốt bàn ngón
HEEL = np.array([0, -0.68, -0.60])  # cổ chân -> điểm tựa gót
PALM = {'right': np.array([-0.25, -2.75, 0.60]), 'left': np.array([0.25, -2.75, 0.60])}  # khuỷu -> lòng bàn tay


def rot(e):
    return Rotation.from_euler('XYZ', e).as_matrix()


def euler(m):
    return Rotation.from_matrix(m).as_euler('XYZ')


def rx(a):
    return rot((a, 0, 0))


class Pose:
    def __init__(self, rotations=None, offsets=None):
        self.r = {k: np.array(v, float) for k, v in (rotations or {}).items()}
        self.o = {k: np.array(v, float) for k, v in (offsets or {}).items()}

    def world(self, joint):
        parent, base = RIG[joint]
        p = np.array(base, float) + self.o.get(joint, 0)
        r = rot(self.r.get(joint, (0, 0, 0)))
        if parent is None:
            return r, p
        pr, pp = self.world(parent)
        return pr @ r, pp + pr @ p

    def leg(self, side, ankle, pitch=0.0, toes=None, knee_out=0.0, yaw=0.0, guess=None):
        """Đặt cổ chân đúng vị trí ankle, bàn chân nghiêng pitch (dương: mũi chân chúc xuống)."""
        s = SIGN[side]
        thigh, shin, foot = f'{side}Thigh', f'{side}Shin', f'{side}Foot'

        def put(v):
            self.r[thigh] = np.array([v[0], knee_out * s, v[1]])
            self.r[shin] = np.array([v[2], 0, 0])

        def error(v):
            put(v)
            return np.append(self.world(foot)[1] - ankle, 0.001 * (v[2] - 0.05))

        best = least_squares(error, guess if guess is not None else (-0.6, 0, 1.0),
                             bounds=([-2.6, -1.2, 0.0], [1.0, 1.2, 2.6]))
        put(best.x)
        miss = np.linalg.norm(self.world(foot)[1] - ankle)
        self.r[foot] = euler(self.world(shin)[0].T @ rot((pitch, yaw * s, 0)))
        self.r[f'{side}Toes'] = np.array([-max(pitch, 0) if toes is None else toes, 0, 0])
        return miss

    def arm(self, side, palm, elbow, guess=None):
        """Đưa lòng bàn tay tới palm, khuỷu hướng về elbow (toạ độ thế giới); khuỷu chỉ gập một trục như thật."""
        upper, fore = f'{side}UpperArm', f'{side}Forearm'

        def put(v):
            self.r[upper] = euler(Rotation.from_rotvec(v[:3]).as_matrix())
            self.r[fore] = np.array([v[3], 0, 0])

        def error(v):
            put(v)
            r, p = self.world(fore)
            return np.concatenate([(p + r @ PALM[side] - palm), 0.45 * (p - elbow), 0.02 * v[:3]])

        best = None
        for g in ([guess] if guess is not None else []) + [(0, 0, 0, -1), (-1, 0, 0, -1), (0, 0, SIGN[side], -1.5),
                                                           (0.5, -SIGN[side], 0, -1.5)]:
            got = least_squares(error, g, bounds=([-4, -4, -4, -2.55], [4, 4, 4, 0]))
            if best is None or got.cost < best.cost * (0.5 if guess is not None else 1):
                best = got
        put(best.x)
        r, p = self.world(fore)
        return best.x, np.linalg.norm(p + r @ PALM[side] - palm)


def ease(x):
    x = min(1, max(0, x))
    return x * x * (3 - 2 * x)


def ramp(t, a, b):
    return ease((t - a) / (b - a))


def mix(a, b, k):
    return np.array(a, float) + (np.array(b, float) - np.array(a, float)) * k


def frames(fn, n):
    out, worst, state = [], 0, {}
    for i in range(n + 1):
        t = i / n
        pose, miss = fn(t, state)
        worst = max(worst, miss)
        out.append((t, pose))
    return out, worst


def export(items):
    keyframes = []
    for t, pose in items:
        clean = lambda d: {k: [round(float(x), 3) + 0.0 for x in v] for k, v in d.items() if np.abs(v).max() > 0.0015}
        f = {'t': round(t, 4), 'rotations': clean(pose.r)}
        if clean(pose.o):
            f['offsets'] = clean(pose.o)
        keyframes.append(f)
    return keyframes


# ------------------------------------------------------------------ Dáng đi
STANCE_SPEED = 10.6  # quãng đường mặt đất lùi lại trong một chu kỳ
CONTACT_Z = 2.10     # cổ chân lúc chạm gót, so với khung chậu


def foot_path(u):
    """u = 0 lúc chạm gót; pha trụ 0 - 0.6; pha lăng 0.6 - 1. Trả về (y, z cổ chân, góc bàn chân)."""
    flat_z = lambda v: CONTACT_Z - STANCE_SPEED * v
    if u < 0.10:                       # chạm gót rồi áp bàn chân
        a = -0.32 * (1 - ease(u / 0.10))
        d = rx(a) @ -HEEL + HEEL
        return 1.20 + d[1], flat_z(u) + d[2], a
    if u < 0.34:                       # cả bàn chân chịu lực
        return 1.20, flat_z(u), 0.0
    if u <= 0.60:                      # nhấc gót, đạp bằng mũi chân
        a = 0.95 * ((u - 0.34) / 0.26) ** 1.7
        d = rx(a) @ -BALL + BALL
        return 1.20 + d[1], flat_z(u) + d[2], a
    k = (u - 0.60) / 0.40              # pha lăng
    y0, z0, a0 = foot_path(0.60)
    y1, z1, a1 = foot_path(0.0)
    z = z0 + (z1 - z0) * (0.35 * k + 0.65 * ease(k)) - 0.55 * math.sin(math.pi * k) * (1 - k)
    y = y0 + (y1 - y0) * ease(k * 1.15) + 0.95 * math.sin(math.pi * k) * (1 - 0.6 * k)
    a = a0 * (1 - ease(k / 0.55)) + a1 * ramp(k, 0.55, 0.95)
    return y, z, a


def walking(t, state):
    # t = 0 lúc chân phải rời đất, để khớp thứ tự các pha: lăng, trụ, đạp đất
    ur = (t + 0.60) % 1
    ul = (ur + 0.50) % 1
    c = 2 * math.pi
    stride = math.cos(c * ur)         # +1 khi chân phải ở trước nhất
    pose = Pose()
    # Trọng tâm cao nhất giữa pha trụ, thấp nhất lúc hai chân cùng chạm đất; nghiêng sang bên chân trụ
    side = math.sin(c * (ur + 0.0))
    pose.o['pelvis'] = np.array([-0.22 * side, -0.26 - 0.17 * math.cos(2 * c * (ur - 0.04)), 0])
    pose.r['pelvis'] = np.array([0.04, 0.09 * stride, 0.045 * side])
    pose.r['torso'] = np.array([0.02, -0.07 * stride, -0.045 * side])
    pose.r['chest'] = np.array([0.0, -0.12 * stride, 0])
    pose.r['neck'] = np.array([-0.05, 0.10 * stride, 0])
    for sd, sg in (('right', -1), ('left', 1)):
        swing = sg * stride           # tay cùng bên đi ngược chân
        pose.r[f'{sd}UpperArm'] = np.array([-0.02 - 0.40 * swing, -0.55 * sg, 0.03 * sg])
        pose.r[f'{sd}Forearm'] = np.array([-0.26 - 0.16 * swing, 0, 0])
    miss = 0
    for sd, u in (('right', ur), ('left', ul)):
        y, z, a = foot_path(u)
        m = pose.leg(sd, np.array([ANKLE_REST[sd][0] * 0.85, y, z - 0.10]), a, guess=state.get(sd))
        state[sd] = (pose.r[f'{sd}Thigh'][0], pose.r[f'{sd}Thigh'][2], max(0.02, pose.r[f'{sd}Shin'][0]))
        miss = max(miss, m)
    return pose, miss


# ------------------------------------------------------------------ Chân, thân
def squat(t, state):
    k = ramp(t, 0.02, 0.42) * (1 - ramp(t, 0.58, 0.98))
    p = Pose({'pelvis': (0.62 * k, 0, 0), 'torso': (0.10 * k, 0, 0), 'chest': (0.02 * k, 0, 0), 'neck': (-0.42 * k, 0, 0)},
             {'pelvis': (0, -3.75 * k, -1.75 * k)})
    for sd in SIGN:
        p.r[f'{sd}ShoulderGirdle'] = np.array([-0.12 * k, 0, 0])
        p.r[f'{sd}UpperArm'] = np.array([-1.95 * k, 0, 0])
        p.r[f'{sd}Forearm'] = np.array([-0.15 * k, 0, 0])
    ankle = {sd: ANKLE_REST[sd] + np.array([0.35 * SIGN[sd], 0, 0]) for sd in SIGN}
    return p, max(p.leg(sd, ankle[sd], knee_out=0.38 * k, yaw=0.10) for sd in SIGN)


def lunge(t, state):
    step = ramp(t, 0.02, 0.30) * (1 - ramp(t, 0.72, 0.98))
    down = ramp(t, 0.26, 0.50) * (1 - ramp(t, 0.60, 0.80))
    air = max(math.sin(math.pi * min(1, max(0, (t - 0.02) / 0.28))), math.sin(math.pi * min(1, max(0, (t - 0.72) / 0.26))))
    p = Pose({'pelvis': (0.06 * down, 0, 0), 'torso': (0.04 * down, 0, 0), 'neck': (-0.06 * down, 0, 0)},
             {'pelvis': (0, -0.80 * step - 2.75 * down, 2.15 * step + 0.95 * down)})
    for sd in SIGN:
        p.r[f'{sd}UpperArm'] = np.array([-0.05, 0, 0.30 * SIGN[sd] * step])
        p.r[f'{sd}Forearm'] = np.array([-0.9 * step, 0, 0])
    front = ANKLE_REST['right'] + np.array([0, 0.75 * air, 6.9 * step])
    m1 = p.leg('right', front, -0.22 * air)
    a = 0.55 * step + 0.75 * down
    back = ANKLE_REST['left'] + BALL + rx(a) @ -BALL
    return p, max(m1, p.leg('left', back, a))


def deadlift(t, state):
    k = ramp(t, 0.02, 0.42) * (1 - ramp(t, 0.50, 0.84))
    lock = ramp(t, 0.80, 0.90) * (1 - ramp(t, 0.95, 1.0))
    p = Pose({'pelvis': (1.12 * k - 0.07 * lock, 0, 0), 'torso': (0.08 * k, 0, 0), 'chest': (0.02 * k - 0.05 * lock, 0, 0),
              'neck': (-0.40 * k, 0, 0)},
             {'pelvis': (0, -1.25 * k, -1.90 * k + 0.12 * lock)})
    miss = max(p.leg(sd, ANKLE_REST[sd]) for sd in SIGN)
    # Tạ đi sát ống chân: tay buông thẳng từ vai
    for sd in SIGN:
        s = SIGN[sd]
        p.r[f'{sd}ShoulderGirdle'] = np.array([-0.05 * k, 0, 0])
        p.r[f'{sd}Forearm'] = np.array([-0.06, 0, 0])

        def gap(x):
            p.r[f'{sd}UpperArm'] = np.array([x[0], -0.9 * s, -0.10 * s])
            r, e = p.world(f'{sd}Forearm')
            return (e + r @ PALM[sd])[2] - (0.72 + 0.50 * k)

        gap(least_squares(gap, [-0.9 * k]).x)
    return p, miss


BENCH_TOP = 3.65
SHOULDER_REST = np.array([0, 4.35, -1.05])  # điểm lưng trên tựa ghế, so với khung chậu


def hip_thrust(t, state):
    k = 1 - ramp(t, 0.02, 0.40) * (1 - ramp(t, 0.44, 0.78))       # 1: hông cao, 0: hông hạ
    lock = ramp(t, 0.76, 0.88) * (1 - ramp(t, 0.94, 1.0))
    trunk = -1.02 - 0.55 * k
    p = Pose({'pelvis': (trunk - 0.08 * lock, 0, 0), 'torso': (0.05 * lock + 0.02, 0, 0), 'chest': (0.03, 0, 0),
              'neck': (0.35 + 0.25 * k, 0, 0)})
    pivot = np.array([0, BENCH_TOP, -4.35])
    p.o['pelvis'] = pivot - rx(trunk) @ SHOULDER_REST - np.array(RIG['pelvis'][1]) + np.array([0, 0.10 * lock, 0])
    for sd in SIGN:
        s = SIGN[sd]
        p.r[f'{sd}UpperArm'] = np.array([0.10, 0, 1.05 * s])
        p.r[f'{sd}Forearm'] = np.array([-0.25, 0, 0])
        p.r[f'{sd}ShoulderGirdle'] = np.array([0, 0, 0.18 * s])
    ankle = {sd: np.array([1.0 * SIGN[sd], 1.20, 3.75]) for sd in SIGN}
    return p, max(p.leg(sd, ankle[sd], knee_out=0.10, guess=(-0.3, 0, 1.4)) for sd in SIGN)


def forward_bending(t, state):
    a, b = ramp(t, 0, 0.55), ramp(t, 0.38, 1)
    p = Pose({'pelvis': (0.05 * a + 0.80 * b, 0, 0), 'torso': (0.30 * a + 0.12 * b, 0, 0),
              'chest': (0.32 * a + 0.12 * b, 0, 0), 'neck': (0.28 * a + 0.05 * b, 0, 0)},
             {'pelvis': (0, -0.10 * b, -0.15 * a - 0.85 * b)})
    lean = sum(p.r[j][0] for j in ('pelvis', 'torso', 'chest'))
    for sd in SIGN:
        p.r[f'{sd}ShoulderGirdle'] = np.array([-0.10 * lean, 0, 0])
        p.r[f'{sd}UpperArm'] = np.array([-0.92 * lean, 0, 0])
    return p, max(p.leg(sd, ANKLE_REST[sd], guess=(-0.3, 0, 0.1)) for sd in SIGN)


def trunk_rotation(t, state):
    head, trunk, end = ramp(t, 0, 0.40), ramp(t, 0.18, 0.75), ramp(t, 0.68, 1)
    p = Pose({'pelvis': (0, 0.12 * trunk + 0.03 * end, 0), 'torso': (0, 0.26 * trunk + 0.05 * end, 0),
              'chest': (-0.02, 0.36 * trunk + 0.06 * end, 0), 'neck': (0, 0.48 * head + 0.10 * end, 0)})
    p.r['rightUpperArm'] = np.array([-0.50 * trunk, 0.55 * trunk, 0])
    p.r['rightForearm'] = np.array([-1.15 * trunk, 0, 0])
    p.r['leftUpperArm'] = np.array([0.15 * trunk, 0, 0.45 * trunk])
    p.r['leftForearm'] = np.array([-1.0 * trunk, 0, 0])
    return p, max(p.leg(sd, ANKLE_REST[sd], guess=(0, 0, 0.05)) for sd in SIGN)


# ------------------------------------------------------------------ Giương cung
def archer(stance):
    def fn(t, state):
        s0 = ramp(t, 0, 0.30) if stance else 0
        reach = ramp(t, 0.22, 0.48) if stance else ramp(t, 0, 0.36)
        draw = ramp(t, 0.48, 0.82) if stance else ramp(t, 0.36, 0.78)
        open_ = ramp(t, 0.80, 1)
        p = Pose({'torso': (0, 0.10 * reach, 0), 'chest': (-0.03 * draw - 0.09 * open_, 0.16 * reach - 0.10 * draw, 0),
                  'neck': (0, 0.95 * reach + 0.12 * draw, 0),
                  'leftShoulderGirdle': (0, -0.05 * reach, 0.20 * reach),
                  'rightShoulderGirdle': (0, 0.20 * reach * (1 - draw) - 0.30 * draw - 0.08 * open_, -0.18 * reach)})
        p.o['leftShoulderGirdle'] = np.array([0, 0.05 * reach, 0])
        p.o['rightShoulderGirdle'] = np.array([0.12 * draw, 0.05 * reach, -0.06 * draw])
        miss = 0
        if stance:
            p.o['pelvis'] = np.array([-1.0 * s0, -1.75 * s0, -0.25 * s0])
            lift = 0.55 * math.sin(math.pi * min(1, t / 0.30))
            miss = max(p.leg('right', ANKLE_REST['right'] + np.array([-2.35 * s0, lift, 0]), knee_out=0.55 * s0, yaw=0.30 * s0),
                       p.leg('left', ANKLE_REST['left'] + np.array([0.35 * s0, 0, 0]), knee_out=0.55 * s0, yaw=0.30 * s0))
        shift = p.o.get('pelvis', np.zeros(3))
        rest = Pose(offsets={'pelvis': shift})
        # Tay trước (trái) đẩy thẳng sang bên
        r, e = rest.world('leftForearm')
        hand0, elbow0 = e + PALM['left'], e
        hand1, elbow1 = np.array([7.15, 14.05, 0.55]) + shift, np.array([4.6, 14.0, 0.05]) + shift
        arc = math.sin(math.pi * reach)
        g, m = p.arm('left', mix(hand0, hand1, reach) + np.array([0.7, -0.4, 1.8]) * arc,
                     mix(elbow0, elbow1, reach) + np.array([0.3, -0.3, 0.5]) * arc, state.get('l'))
        state['l'] = g
        miss = max(miss, m * 0.3)
        # Tay sau (phải) với tới dây cung rồi kéo về trước vai
        r, e = rest.world('rightForearm')
        hand0, elbow0 = e + PALM['right'], e
        hand1, elbow1 = np.array([1.75, 13.9, 2.6]) + shift, np.array([-1.5, 13.4, 2.0]) + shift
        hand2, elbow2 = np.array([-1.55, 14.0, 1.45]) + shift, np.array([-4.35, 14.05, -0.75]) + shift
        hand = mix(mix(hand0, hand1, reach), hand2, draw) + np.array([-0.3, 0, 1.2]) * arc
        elbow = mix(mix(elbow0, elbow1, reach), elbow2, draw)
        g, m = p.arm('right', hand, elbow, state.get('r'))
        state['r'] = g
        return p, max(miss, m * 0.3)
    return fn


# ------------------------------------------------------------------ Vai, khuỷu: vài tư thế mốc, app tự nội suy
def key(t, rotations=None, offsets=None):
    return t, Pose(rotations, offsets)


G, U, F = 'rightShoulderGirdle', 'rightUpperArm', 'rightForearm'
UP = lambda y, x=0, z=0: {G: (x, y, z)}

SIMPLE = {
    'shoulder_abduction': [
        key(0),
        key(0.20, {U: (0, 0, -0.28), G: (0, 0, -0.02)}),
        key(0.55, {G: (0, 0, -0.32), U: (0, 0, -1.20), 'neck': (0, 0, 0.03)}, UP(0.04)),
        key(0.80, {G: (0, 0, -0.52), U: (-0.10, 0, -1.72), 'chest': (0, 0, -0.03), 'neck': (0, 0, 0.05)}, UP(0.08)),
        key(1, {G: (0, 0, -0.62), U: (-0.15, 0, -2.15), 'chest': (-0.03, 0, -0.08), 'neck': (0, 0, 0.10)}, UP(0.14)),
    ],
    'shoulder_adduction': [
        key(0, {G: (0, 0, -0.60), U: (-0.12, 0, -2.0), 'chest': (0, 0, -0.05), 'neck': (0, 0, 0.05)}, UP(0.12)),
        key(0.38, {G: (0, 0, -0.32), U: (0, 0, -1.20)}, UP(0.04)),
        key(0.72, {G: (0, 0, 0), U: (-0.10, 0, 0.05)}),
        key(1, {G: (0, 0.22, 0.02), U: (-0.62, 0.30, 0.52), F: (-0.45, 0, 0), 'chest': (0, 0.06, 0)}),
    ],
    'shoulder_flexion': [
        key(0),
        key(0.34, {G: (-0.05, 0.05, -0.04), U: (-1.0, 0, 0)}),
        key(0.67, {G: (-0.12, 0.10, -0.22), U: (-1.90, 0, -0.10), 'chest': (-0.02, 0, 0)}, UP(0.03)),
        key(1, {G: (-0.12, 0.05, -0.48), U: (-2.62, 0, -0.32), 'chest': (-0.08, 0, -0.03), 'neck': (-0.05, 0, 0)}, UP(0.10)),
    ],
    'shoulder_extension': [
        key(0),
        key(1, {G: (0.16, -0.12, 0), U: (0.78, 0, -0.06), 'chest': (0.05, -0.05, 0), 'neck': (-0.05, 0.05, 0)}, UP(0, 0.05, -0.05)),
    ],
    'shoulder_internal_rotation': [
        key(0),
        key(0.30, {U: (0, 0, -0.06), F: (-1.57, 0, 0)}),
        key(1, {G: (0, 0.14, 0), U: (0, 1.02, -0.10), F: (-1.57, 0, 0)}),
    ],
    'shoulder_external_rotation': [
        key(0),
        key(0.30, {U: (0, 0, -0.06), F: (-1.57, 0, 0)}),
        key(1, {G: (0, -0.16, 0), U: (0, -1.05, -0.10), F: (-1.57, 0, 0)}, UP(0, 0.06, -0.03)),
    ],
    'elbow_flexion': [
        key(0),
        key(1, {U: (-0.10, 0, 0), F: (-2.45, 0, 0)}),
    ],
    'elbow_extension': [
        key(0, {U: (-0.10, 0, 0), F: (-2.45, 0, 0)}),
        key(1, {U: (0.06, 0, 0), F: (0.03, 0, 0)}),
    ],
    'scapular_elevation': [
        key(0),
        key(1, {G: (0, 0, -0.10), 'leftShoulderGirdle': (0, 0, 0.10), U: (0, 0, 0.06), 'leftUpperArm': (0, 0, -0.06),
                'neck': (0.05, 0, 0)}, {G: (0.05, 0.46, 0), 'leftShoulderGirdle': (-0.05, 0.46, 0)}),
    ],
    'scapular_retraction': [
        key(0, {G: (0, 0.12, 0), 'leftShoulderGirdle': (0, -0.12, 0), 'chest': (0.05, 0, 0)}),
        key(1, {'chest': (-0.13, 0, 0), 'neck': (0.08, 0, 0), G: (0, -0.40, 0.03), 'leftShoulderGirdle': (0, 0.40, -0.03),
                U: (0.30, -0.10, -0.08), 'leftUpperArm': (0.30, 0.10, 0.08), F: (-0.35, 0, 0), 'leftForearm': (-0.35, 0, 0)},
            {G: (0.16, -0.03, -0.12), 'leftShoulderGirdle': (-0.16, -0.03, -0.12)}),
    ],
}


def hand_behind_back(t, state):
    a, b, c = ramp(t, 0, 0.30), ramp(t, 0.25, 0.65), ramp(t, 0.60, 1)
    p = Pose({'torso': (-0.03 * c, 0, 0), 'chest': (-0.02 * b - 0.14 * c, -0.08 * b, 0), 'neck': (0.05 * b + 0.05 * c, 0.05 * b, 0),
              G: (0.10 * b, 0.16 * b, 0.05 * b - 0.12 * c)}, {G: (0, -0.05 * b + 0.12 * c, -0.03 * b)})
    _, e = Pose().world(F)
    path = [(e + PALM['right'], e), (np.array([-3.05, 9.0, -1.75]), np.array([-2.75, 11.4, -1.35])),
            (np.array([-0.65, 10.9, -1.70]), np.array([-3.05, 11.7, -1.75])),
            (np.array([-0.30, 12.75, -1.95]), np.array([-2.95, 11.75, -1.95]))]
    hand, elbow = path[0]
    for (h, el), k in zip(path[1:], (a, b, c)):
        hand, elbow = mix(hand, h, k), mix(elbow, el, k)
    g, m = p.arm('right', hand, elbow, state.get('r'))
    state['r'] = g
    return p, m * 0.3


BAKED = {  # id: (hàm, số khung)
    'walking_gait': (walking, 30),
    'squat': (squat, 20),
    'lunges': (lunge, 28),
    'deadlift': (deadlift, 24),
    'hip_thrust': (hip_thrust, 24),
    'forward_bending': (forward_bending, 14),
    'trunk_rotation': (trunk_rotation, 14),
    'archer_pull': (archer(False), 18),
    'daodan_archer_pull': (archer(True), 22),
    'daodan_hand_behind_back': (hand_behind_back, 18),
}


def save(path, data):
    """Ghi JSON thụt lề 2, riêng mỗi keyframe nằm gọn trên một dòng để file không phình to."""
    lines = {}
    for movement in data.values():
        for i, frame in enumerate(movement.get('keyframes', [])):
            token = f'@@{len(lines)}@@'
            lines[token] = json.dumps(frame, ensure_ascii=False, separators=(',', ':'))
            movement['keyframes'][i] = token
    text = json.dumps(data, ensure_ascii=False, indent=2)
    for token, line in lines.items():
        text = text.replace(f'"{token}"', line, 1)
    path.write_text(text + '\n', encoding='utf-8')


def main():
    path = Path(__file__).resolve().parent.parent / 'data' / 'movements.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    for mid, (fn, n) in BAKED.items():
        items, worst = frames(fn, n)
        data[mid]['keyframes'] = export(items)
        data[mid]['interpolation'] = 'linear'
        print(f'{mid}: {n + 1} khung, sai số vị trí lớn nhất {worst:.3f}')
    for mid, items in SIMPLE.items():
        data[mid]['keyframes'] = export(items)
        print(f'{mid}: {len(items)} tư thế mốc')
    save(path, data)


if __name__ == '__main__':
    main()
