#!/usr/bin/env python3
"""Make a private visual study of one local video. Python 3, Pillow and FFmpeg 5.1+."""

import argparse
import json
import math
import os
import re
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageStat

NUMBER = r"[-+\d.eE]+"
FORMATS = "mov,mp4,matroska,webm,avi,flv,ogg,gif,mpegts,mpeg"


def decode(args, offset, length, vf, count=None, dest=None):
    command = [
        args.ffmpeg, "-nostdin", "-hide_banner", "-nostats", "-n", "-loglevel", "info",
        "-protocol_whitelist", "file,pipe", "-format_whitelist", FORMATS,
    ]
    if offset:
        command += ["-ss", f"{offset:.6f}"]
    if length:
        command += ["-t", f"{length:.6f}"]
    command += ["-i", str(args.video.resolve()), "-map", "0:V:0", "-vf", vf]
    if count:
        command += ["-frames:v", str(count)]
    if dest is None:
        command += ["-f", "null", "-"]
    else:
        command += [
            "-fps_mode", "passthrough", "-pix_fmt", "rgb24", "-compression_level", "2",
            "-map_metadata", "-1", "-f", "image2", str(dest / "%03d.png"),
        ]
    result = subprocess.run(command, capture_output=True, timeout=300)
    log = result.stderr.decode("utf8", "replace")
    if result.returncode:
        raise ValueError(f"FFmpeg failed ({result.returncode}). Check the format, file and FFmpeg path.")
    return log


def probe(args):
    log = decode(args, 0, None, "showinfo", 1)
    shape = re.search(r"\bsar:(\d+)/(\d+)\s+s:(\d+)x(\d+)", log)
    if not shape:
        raise ValueError("No decodable video stream.")
    sar_n, sar_d, width, height = map(int, shape.groups())
    rate = re.search(r"frame_rate:\s*(\d+)/(\d+)", log)
    duration = re.search(r"Duration: (\d+):(\d+):([\d.]+)", log)
    seconds = None
    if duration:
        h, m, s = map(float, duration.groups())
        seconds = round(h * 3600 + m * 60 + s, 3)
    return {
        "file": args.video.name, "container_seconds": seconds,
        "display_pixels": [round(width * (sar_n / sar_d if sar_n and sar_d else 1)), height],
        "reported_fps": round(int(rate[1]) / int(rate[2]), 5)
        if rate and int(rate[2]) else None,
    }


def palette(image):
    # Equal-area film swatches. Inspect the unquantized frame for rare accents.
    q = image.resize((160, 160)).quantize(10, method=Image.Quantize.MAXCOVERAGE)
    table = q.getpalette()
    return [
        {"hex": "#%02x%02x%02x" % tuple(table[3*i:3*i+3]), "area": round(n / 25600, 4)}
        for n, i in sorted(q.getcolors(), reverse=True)
    ]


def strip(args, base, name, offset, length, count, width, height, motion):
    folder = base / name
    folder.mkdir()
    scale = min(1, args.size / max(width, height))
    w, h = [max(1, round(x * scale)) for x in (width, height)]
    vf = f"scale={w}:{h},setsar=1,showinfo"
    if not motion:
        # Sample actual presentation times. Don't manufacture repeats with an fps filter.
        freq = count / length
        select = f"isnan(prev_selected_t)+gt(floor(t*{freq}),floor(prev_selected_t*{freq}))"
        vf = f"select='{select}',{vf}"
    log = decode(args, offset, length, vf, count, folder)
    stamps = [
        round(offset + float(s), 6)
        for s in re.findall(r"\bn:\s*\d+\s+pts:\s*\S+\s+pts_time:(" + NUMBER + ")", log)
    ]
    frames = sorted(folder.glob("*.png"))
    if not frames or len(frames) > len(stamps):
        raise ValueError(f"No timestamped frames at {offset:g}s. Choose an earlier time.")
    tw, th = [max(1, round(x * 268 / max(w, h))) for x in (w, h)]
    cw, ch = max(160, tw) + 8, th + 34
    cols = min(6 if len(frames) > 20 else 4, len(frames))
    sheet = Image.new("RGB", (cw * cols, ch * math.ceil(len(frames) / cols)), "#262739")
    draw = ImageDraw.Draw(sheet)
    rows = []
    prev = None
    for i, path in enumerate(frames):
        with Image.open(path) as frame:
            im = frame.convert("RGB")
        row = {"path": f"{name}/{path.name}", "seconds": stamps[i]}
        x, y = (i % cols) * cw, (i // cols) * ch
        sheet.paste(im.resize((tw, th)), (x + (cw - tw) // 2, y + 4))
        if motion:
            if prev is not None:
                diff = ImageChops.difference(im, prev)
                row["mean_rgb_change_0_255"] = round(sum(ImageStat.Stat(diff).mean) / 3, 3)
            prev = im
        else:
            row["swatches"] = palette(im)
            for j, color in enumerate(row["swatches"]):
                left = x + cw - 5 - (len(row["swatches"]) - j) * 6
                draw.rectangle([left, y+th+10, left+5, y+th+22], fill=color["hex"])
        draw.text((x + 5, y + th + 9), f"{i+1:02d}   {stamps[i]:.3f}s", fill="#faf8e8")
        rows.append(row)
    sheet.save(base / (name + ".jpg"), quality=92, subsampling=0)
    return rows


def study(args, folder):
    source = probe(args)
    duration = source["container_seconds"]
    available = duration - args.start if duration else math.inf
    length = min(available, args.length if args.length is not None else math.inf)
    if not 0 < length <= 300:
        raise ValueError("Choose a nonempty window of up to 300s with --start and --length.")
    stop = args.start + length
    if any(not args.start <= t < stop for t in args.motion):
        raise ValueError("--motion uses seconds from the start of the video, within the study window.")
    log = decode(args, args.start, length, "scale=120:120,scdet=t=8")
    changes = re.findall(r"lavfi.scd.score:\s*(" + NUMBER + r"), lavfi.scd.time:\s*(" + NUMBER + ")", log)
    data = {
        "source": source, "window_seconds": [args.start, stop],
        "cut_candidates": [
            {"seconds": round(args.start + float(t), 6), "score": float(score)}
            for score, t in changes
        ],
        "overview": strip(args, folder, "overview", args.start, length, args.count,
                          *source["display_pixels"], False),
        "motion": {},
    }
    for i, t in enumerate(args.motion):
        name = f"motion-{i+1}"
        data["motion"][name] = strip(args, folder, name, t, stop - t, 12,
                                      *source["display_pixels"], True)
    (folder / "study.json").write_text(json.dumps(data, indent=2) + "\n", encoding="utf8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", type=Path)
    parser.add_argument("destination", type=Path, help="A new folder outside the released skill")
    parser.add_argument("--ffmpeg", default=os.environ.get("FFMPEG", "ffmpeg"))
    parser.add_argument("--start", type=float, default=0)
    parser.add_argument("--length", type=float)
    parser.add_argument("--count", type=int, default=20, help="1 to 48 overview frames")
    parser.add_argument("--size", type=int, default=1080, help="Longest saved edge, up to 2160 px")
    parser.add_argument("--motion", type=float, action="append", default=[],
                        help="First time of a 12-frame strip, in seconds. Repeat up to four times.")
    args = parser.parse_args()
    if not (1 <= args.count <= 48 and 1 <= args.size <= 2160 and len(args.motion) <= 4):
        parser.error("Choose valid sample sizes. See --help.")
    if not math.isfinite(args.start) or args.start < 0 or (
        args.length is not None and (not math.isfinite(args.length) or args.length <= 0)
    ):
        parser.error("Supply finite, nonnegative times and a positive length.")
    if not args.video.is_file() or os.path.lexists(args.destination):
        parser.error("Supply an existing local video and a new output path.")
    try:
        args.destination.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=args.destination.parent) as scratch:
            folder = Path(scratch)
            study(args, folder)
            args.destination.mkdir()
            for entry in folder.iterdir():
                entry.rename(args.destination / entry.name)
    except (ValueError, OSError, subprocess.SubprocessError) as error:
        parser.error(str(error))
    print(f"Open {args.destination / 'overview.jpg'} and study.json.")


if __name__ == "__main__":
    main()
