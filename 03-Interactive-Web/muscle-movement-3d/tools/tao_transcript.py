# -*- coding: utf-8 -*-
"""Tạo data/transcripts.json: lời giảng của từng video, có mốc thời gian đến từng chữ.

  python tools/tao_transcript.py loi_doc.json 01C=video.mp4 02A=video.mp4 ...

loi_doc.json: {"02A": [{"shot": "...", "dur": 10, "text": "..."}, ...]}, đúng thứ tự shot trong video.
Mỗi shot bắt đầu đúng ở tổng thời lượng các shot trước. Trong một shot, chỗ nghỉ của giọng đọc
được khớp với dấu câu, nên câu và chữ sáng theo đúng tiếng nói. Video đã có trong file thì được thay.
Cần: numpy, ffmpeg.
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np

RA = Path(__file__).resolve().parent.parent / "data" / "transcripts.json"
HZ, BUOC = 16000, 0.02  # tần số lấy mẫu, độ dài một khung (giây)


def tieng_noi(video):
    """Mảng đúng/sai theo từng khung 20 ms: có tiếng nói hay không."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-vn", "-ac", "1", "-ar", str(HZ), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    a = np.frombuffer(raw, "<f4")
    n = int(HZ * BUOC)
    db = 20 * np.log10(np.sqrt((a[: len(a) // n * n].reshape(-1, n) ** 2).mean(1)) + 1e-7)
    return db > np.percentile(db, 95) - 28


def khoang_nghi(noi, dau, cuoi):
    """Các khoảng lặng nằm giữa hai đoạn nói trong [dau, cuoi), kèm điểm đầu và điểm cuối của tiếng nói."""
    vi_tri = np.flatnonzero(noi[dau:cuoi]) + dau
    if len(vi_tri) == 0:
        return dau, cuoi, []
    cach = np.diff(vi_tri)
    return vi_tri[0], vi_tri[-1] + 1, [(int(vi_tri[i]) + 1, int(vi_tri[i + 1])) for i in np.flatnonzero(cach > 5)]


def cat(phan, noi, dau, cuoi):
    """Chia [dau, cuoi) cho các phần chữ, mỗi ranh giới rơi vào một khoảng nghỉ. Trả về [(đầu, cuối)]."""
    a, b, nghi = khoang_nghi(noi, dau, cuoi)
    k = len(phan) - 1
    if k == 0:
        return [(a, b)]
    chu = np.cumsum([len(p) for p in phan]) / sum(len(p) for p in phan)
    if len(nghi) < k:
        moc = [a] + [int(a + (b - a) * c) for c in chu[:-1]] + [b]
        return list(zip(moc[:-1], moc[1:]))
    tong = max(1, noi[a:b].sum())
    da_noi = [noi[a:g0].sum() / tong for g0, _ in nghi]
    gia = np.full((k, len(nghi)), np.inf)
    truoc = np.zeros((k, len(nghi)), int)
    for i in range(k):
        for j, (g0, g1) in enumerate(nghi):
            phi = abs(da_noi[j] - chu[i]) * 10 - min(1.2, (g1 - g0) * BUOC)
            if i == 0:
                gia[i, j] = phi
            elif j:
                t = int(np.argmin(gia[i - 1, :j]))
                gia[i, j], truoc[i, j] = gia[i - 1, t] + phi, t
    j = int(np.argmin(gia[-1]))
    chon = [j]
    for i in range(k - 1, 0, -1):
        j = truoc[i, j]
        chon.append(j)
    ra, s = [], a
    for j in reversed(chon):
        ra.append((s, nghi[j][0]))
        s = nghi[j][1]
    return ra + [(s, b)]


def moc_chu(cum, noi, a, b):
    """Thời điểm bắt đầu của từng chữ trong một cụm, tính theo phần thời gian thật sự có tiếng."""
    chu = cum.split()
    do_dai = np.array([len(c) + 1 for c in chu], float)
    bat_dau = np.concatenate([[0], np.cumsum(do_dai)[:-1]]) / do_dai.sum()
    co = np.flatnonzero(noi[a:b]) + a
    return [round(float(co[min(len(co) - 1, int(f * len(co)))]) * BUOC, 2) if len(co) else round(a * BUOC, 2) for f in bat_dau]


def mot_video(shots, video):
    noi, cau, t = tieng_noi(video), [], 0
    lech = len(noi) * BUOC - sum(s["dur"] for s in shots)
    if abs(lech) > 1.5:
        raise SystemExit(f"{video}: dài hơn lời đọc {lech:.1f} giây, xem lại thứ tự hoặc thời lượng shot")
    for s in shots:
        dau, cuoi = int(t / BUOC), min(len(noi), int((t + s["dur"]) / BUOC))
        t += s["dur"]
        cac_cau = re.findall(r"[^.?!]+[.?!]+", s["text"].strip())
        for c, (a, b) in zip(cac_cau, cat(cac_cau, noi, dau, cuoi)):
            cum = [x for x in re.split(r"(?<=[,:;])\s+", c.strip()) if x]
            w = [m for x, (p, q) in zip(cum, cat(cum, noi, a, b)) for m in moc_chu(x, noi, p, q)]
            cau.append({"start": round(a * BUOC, 2), "end": round(b * BUOC, 2), "text": c.strip(), "words": w})
    return cau


if __name__ == "__main__":
    loi = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    ra = json.loads(RA.read_text(encoding="utf-8")) if RA.exists() else {}
    for doi in sys.argv[2:]:
        ma, video = doi.split("=", 1)
        ra[ma] = mot_video(loi[ma], video)
        print(ma, len(ra[ma]), "câu")
    with RA.open("w", encoding="utf-8", newline="\n") as f:
        f.write("{\n" + ",\n".join(f'"{k}": [\n' + ",\n".join(json.dumps(c, ensure_ascii=False, separators=(",", ":")) for c in ra[k]) + "\n]" for k in sorted(ra)) + "\n}\n")
