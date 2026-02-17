import random
from typing import Dict, List, Optional, Tuple
import base64
import io
import math
from PIL import Image, ImageDraw, ImageFilter

def extract_dream_features_from_eeg(eeg_data: List[float], electrode_count: int) -> Dict:
    """
    Extract dream features from EEG data.
    Returns feature vector for dream generation.
    """
    # Simulate feature extraction
    features = {
        "vividness": random.uniform(0.5, 1.0),
        "emotional_intensity": random.uniform(0.3, 0.9),
        "visual_complexity": random.uniform(0.4, 0.8),
        "movement_level": random.uniform(0.2, 0.7),
        "color_saturation": random.uniform(0.5, 1.0)
    }
    
    return features

def _img_to_data_url(img: Image.Image) -> str:
    buffered = io.BytesIO()
    img.save(buffered, format="PNG")
    img_str = base64.b64encode(buffered.getvalue()).decode()
    return f"data:image/png;base64,{img_str}"

def _clamp(v: float, lo: float = 0.0, hi: float = 1.0) -> float:
    return max(lo, min(hi, v))

def _color_mix(a: Tuple[int, int, int], b: Tuple[int, int, int], t: float) -> Tuple[int, int, int]:
    t = _clamp(t)
    return (
        int(a[0] + (b[0] - a[0]) * t),
        int(a[1] + (b[1] - a[1]) * t),
        int(a[2] + (b[2] - a[2]) * t),
    )

def _vertical_gradient(draw: ImageDraw.ImageDraw, width: int, height: int, top: Tuple[int,int,int], bottom: Tuple[int,int,int]):
    for y in range(height):
        t = y / max(1, height - 1)
        c = _color_mix(top, bottom, t)
        draw.line([(0, y), (width, y)], fill=c)

def _draw_cloud(draw: ImageDraw.ImageDraw, x: int, y: int, s: int, fill=(240, 248, 255)):
    # simple fluffy cloud
    draw.ellipse([x, y, x + s, y + s], fill=fill)
    draw.ellipse([x + int(s*0.35), y - int(s*0.25), x + int(s*1.25), y + int(s*0.75)], fill=fill)
    draw.ellipse([x + int(s*0.75), y, x + int(s*1.75), y + s], fill=fill)
    draw.rectangle([x + int(s*0.35), y + int(s*0.4), x + int(s*1.55), y + int(s*0.95)], fill=fill)

def _starfield(img: Image.Image, density: int = 900, seed: Optional[int] = None):
    if seed is not None:
        rnd = random.Random(seed)
    else:
        rnd = random
    draw = ImageDraw.Draw(img)
    w, h = img.size
    for _ in range(density):
        x = rnd.randint(0, w - 1)
        y = rnd.randint(0, h - 1)
        b = rnd.randint(140, 255)
        r = rnd.randint(0, 2)
        draw.ellipse([x - r, y - r, x + r, y + r], fill=(b, b, b))

def _planet(draw: ImageDraw.ImageDraw, cx: int, cy: int, r: int, hue: Tuple[int,int,int], light: Tuple[int,int,int]):
    # crude shaded sphere using concentric circles
    for i in range(r, 0, -1):
        t = 1 - (i / r)
        c = _color_mix(hue, light, t * 0.8)
        draw.ellipse([cx - i, cy - i, cx + i, cy + i], fill=c)
    # limb highlight
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(240, 248, 255), width=2)

def _interference_pattern(draw: ImageDraw.ImageDraw, w: int, h: int, strength: float):
    # double-slit like bright fringes
    strength = _clamp(strength)
    center = w / 2
    for x in range(w):
        dx = (x - center) / w
        # fringes via sin^2
        val = (0.5 + 0.5 * (math.sin(60 * dx) ** 2)) * strength
        c = int(30 + 180 * val)
        draw.line([(x, 0), (x, h)], fill=(c, c + 10, c + 40))

def _particle_tracks(draw: ImageDraw.ImageDraw, w: int, h: int, n: int, color: Tuple[int,int,int]):
    for _ in range(n):
        x0 = random.randint(int(w*0.2), int(w*0.8))
        y0 = random.randint(int(h*0.3), int(h*0.75))
        x1 = x0 + random.randint(-260, 260)
        y1 = y0 + random.randint(-200, 200)
        width = random.randint(2, 4)
        draw.line([(x0, y0), (x1, y1)], fill=color, width=width)
        # spark points
        for k in range(8):
            px = int(x0 + (x1 - x0) * (k / 8) + random.randint(-2, 2))
            py = int(y0 + (y1 - y0) * (k / 8) + random.randint(-2, 2))
            draw.ellipse([px - 2, py - 2, px + 2, py + 2], fill=(255, 255, 255))

def generate_dream_image(features: Dict, topic: Optional[str] = None) -> str:
    """
    Generate dream image from extracted features.
    Returns base64 encoded image.
    """
    if topic is None:
        topic, _ = classify_dream_topic(features)

    width, height = 512, 512
    img = Image.new('RGB', (width, height), color=(10, 12, 24))
    draw = ImageDraw.Draw(img)

    vivid = _clamp(float(features.get("vividness", 0.8)))
    emo = _clamp(float(features.get("emotional_intensity", 0.6)))
    sat = _clamp(float(features.get("color_saturation", 0.8)))
    complexity = _clamp(float(features.get("visual_complexity", 0.6)))

    # Palette influenced by features
    sky_top = _color_mix((25, 33, 78), (20, 110, 155), vivid * 0.8)
    sky_bottom = _color_mix((10, 12, 24), (30, 180, 165), sat * 0.6)
    _vertical_gradient(draw, width, height, sky_top, sky_bottom)

    # Physics/cosmos themed synthesis (more "real-ish" and consistent)
    if topic in ("Cosmos", "Black Hole", "Nebula", "Quantum Interference", "Particle Collision", "Wave Mechanics", "Electromagnetism"):
        _starfield(img, density=int(700 + 700 * complexity))

        if topic in ("Cosmos", "Nebula", "Black Hole"):
            # nebula haze
            haze = Image.new("RGBA", (width, height), (0, 0, 0, 0))
            hz = ImageDraw.Draw(haze)
            for _ in range(int(20 + 30 * complexity)):
                x = random.randint(0, width)
                y = random.randint(0, height)
                r = random.randint(60, 180)
                c = _color_mix((60, 140, 255), (45, 212, 191), random.random())
                a = int(40 + 90 * vivid)
                hz.ellipse([x - r, y - r, x + r, y + r], fill=(c[0], c[1], c[2], a))
            haze = haze.filter(ImageFilter.GaussianBlur(radius=18))
            img.paste(haze, (0, 0), haze)

            # planet
            pd = ImageDraw.Draw(img)
            _planet(pd, cx=int(width*0.72), cy=int(height*0.62), r=int(80 + 30*vivid), hue=(40, 120, 200), light=(220, 240, 255))

            if topic == "Black Hole":
                pd.ellipse([160, 190, 352, 382], fill=(0, 0, 0))
                # accretion ring
                for i in range(14):
                    pad = 24 + i * 3
                    col = _color_mix((255, 130, 80), (255, 230, 160), i / 14)
                    pd.ellipse([160 - pad, 190 - pad, 352 + pad, 382 + pad], outline=col, width=2)

        if topic == "Quantum Interference":
            # interference pattern overlay
            overlay = Image.new("RGB", (width, height), (0, 0, 0))
            od = ImageDraw.Draw(overlay)
            # vertical fringes
            for x in range(width):
                dx = (x - width / 2) / width
                val = (0.5 + 0.5 * (math.sin(70 * dx) ** 2)) * (0.6 + 0.4 * vivid)
                c = int(20 + 200 * val)
                od.line([(x, 0), (x, height)], fill=(c, c, min(255, c + 60)))
            overlay = overlay.filter(ImageFilter.GaussianBlur(radius=2))
            img = Image.blend(img, overlay, alpha=0.35)

        if topic == "Particle Collision":
            pd = ImageDraw.Draw(img)
            _particle_tracks(pd, width, height, n=int(10 + 10 * complexity), color=(45, 212, 191))
            img = img.filter(ImageFilter.UnsharpMask(radius=2, percent=160, threshold=3))

        if topic == "Wave Mechanics":
            wd = ImageDraw.Draw(img)
            for i in range(10):
                y = int(height * (0.15 + 0.07 * i))
                amp2 = int(12 + 10 * vivid)
                col = _color_mix((96, 165, 250), (45, 212, 191), i / 10)
                pts = []
                for x in range(0, width, 6):
                    yy = y + int(math.sin((x / width) * 8 * math.pi + i) * amp2)
                    pts.append((x, yy))
                wd.line(pts, fill=col, width=3)
            img = img.filter(ImageFilter.GaussianBlur(radius=0.6))

        if topic == "Electromagnetism":
            ed = ImageDraw.Draw(img)
            # field lines
            cx, cy = int(width * 0.35), int(height * 0.55)
            for a in range(0, 180, 12):
                rr = 220
                x0 = cx + int(rr * math.cos(math.radians(a)))
                y0 = cy + int(rr * math.sin(math.radians(a)))
                x1 = cx + int(rr * math.cos(math.radians(a + 180)))
                y1 = cy + int(rr * math.sin(math.radians(a + 180)))
                col = _color_mix((45, 212, 191), (96, 165, 250), (a % 60) / 60)
                ed.arc([cx - rr, cy - rr, cx + rr, cy + rr], start=a, end=a + 180, fill=col, width=3)
                ed.ellipse([cx - 18, cy - 18, cx + 18, cy + 18], fill=(255, 255, 255))
            img = img.filter(ImageFilter.GaussianBlur(radius=0.4))

        return _img_to_data_url(img)

    # Build a clearer, topic-themed "illustration" fallback
    if topic in ("Nature", "Adventure", "Flying", "Fantasy", "Memory", "Emotional", "Surreal"):
        # horizon
        horizon_y = int(height * 0.62)
        ground = _color_mix((8, 12, 18), (18, 60, 55), sat * 0.5)
        draw.rectangle([0, horizon_y, width, height], fill=ground)

        # sun/moon
        sun_c = _color_mix((255, 210, 120), (255, 120, 160), emo)
        sx = int(width * (0.18 + 0.64 * complexity))
        sy = int(height * (0.18 + 0.12 * (1 - vivid)))
        r = int(42 + 28 * vivid)
        draw.ellipse([sx - r, sy - r, sx + r, sy + r], fill=sun_c)

        # clouds
        cloud_count = int(2 + 4 * complexity)
        for i in range(cloud_count):
            cx = int(width * (0.05 + 0.9 * random.random()))
            cy = int(height * (0.08 + 0.25 * random.random()))
            cs = int(28 + 34 * random.random())
            _draw_cloud(draw, cx, cy, cs, fill=(235, 245, 255))

        if topic in ("Nature", "Adventure"):
            # mountains
            m_color = _color_mix((20, 30, 55), (40, 120, 110), sat * 0.6)
            for i in range(3):
                base_x = int(width * (0.1 + 0.35 * i))
                peak_x = base_x + int(width * 0.18)
                peak_y = horizon_y - int(height * (0.18 + 0.12 * random.random()))
                draw.polygon([(base_x, horizon_y), (peak_x, peak_y), (base_x + int(width * 0.36), horizon_y)], fill=m_color)
                # snowcap
                draw.polygon(
                    [(peak_x, peak_y), (peak_x - 18, peak_y + 28), (peak_x + 18, peak_y + 28)],
                    fill=(245, 250, 255),
                )

        if topic == "Flying":
            # floating balloons/birds
            for i in range(6):
                bx = int(width * (0.1 + 0.8 * random.random()))
                by = int(height * (0.18 + 0.35 * random.random()))
                br = int(10 + 10 * random.random())
                bc = _color_mix((100, 200, 255), (255, 120, 180), emo)
                draw.ellipse([bx - br, by - br, bx + br, by + br], fill=bc)
                draw.line([(bx, by + br), (bx, by + br + 24)], fill=(220, 220, 230), width=2)

        if topic == "Fantasy":
            # castle silhouette
            castle = _color_mix((10, 12, 24), (30, 40, 80), vivid * 0.6)
            cx = int(width * 0.58)
            cy = int(height * 0.48)
            draw.rectangle([cx - 110, cy, cx + 110, horizon_y], fill=castle)
            for t in (-80, 0, 80):
                draw.rectangle([cx + t - 22, cy - 50, cx + t + 22, cy], fill=castle)
                draw.polygon([(cx + t - 26, cy - 50), (cx + t, cy - 80), (cx + t + 26, cy - 50)], fill=castle)

        if topic == "Memory":
            # "photo" frame overlay
            frame = (245, 245, 245)
            pad = 28
            draw.rectangle([pad, pad, width - pad, height - pad], outline=frame, width=10)
            draw.rectangle([pad + 14, pad + 14, width - pad - 14, height - pad - 14], outline=(200, 200, 205), width=2)
            draw.rectangle([pad, height - pad - 64, width - pad, height - pad], fill=frame)

        if topic == "Emotional":
            # hearts
            heart = _color_mix((255, 70, 90), (255, 160, 180), sat)
            for i in range(7):
                hx = int(width * (0.15 + 0.7 * random.random()))
                hy = int(height * (0.2 + 0.45 * random.random()))
                s = int(18 + 22 * random.random())
                draw.ellipse([hx - s, hy - s, hx, hy], fill=heart)
                draw.ellipse([hx, hy - s, hx + s, hy], fill=heart)
                draw.polygon([(hx - s, hy), (hx + s, hy), (hx, hy + int(s * 1.6))], fill=heart)

        if topic == "Surreal":
            # floating cubes
            for i in range(10):
                x = int(width * (0.1 + 0.8 * random.random()))
                y = int(height * (0.12 + 0.55 * random.random()))
                s = int(16 + 30 * random.random())
                c = _color_mix((60, 140, 255), (45, 212, 191), sat)
                draw.rectangle([x, y, x + s, y + s], outline=c, width=3)
                draw.line([(x, y), (x + int(s * 0.3), y - int(s * 0.3))], fill=c, width=2)
    else:
        # Abstract fallback (still cleaner)
        num_shapes = int(complexity * 14) + 6
        for _ in range(num_shapes):
            x = random.randint(0, width)
            y = random.randint(0, height)
            size = random.randint(24, 92)
            r = int(80 + emo * 175)
            g = int(60 + vivid * 195)
            b = int(80 + sat * 175)
            if random.random() > 0.5:
                draw.ellipse([x - size, y - size, x + size, y + size], outline=(r, g, b), width=6)
            else:
                draw.rectangle([x - size, y - size, x + size, y + size], outline=(r, g, b), width=6)

    return _img_to_data_url(img)

def classify_dream_topic(features: Dict) -> tuple:
    """
    Classify dream topic/category.
    Returns (topic, confidence).
    """
    topics = [
        "Cosmos",
        "Nebula",
        "Black Hole",
        "Quantum Interference",
        "Particle Collision",
        "Wave Mechanics",
        "Electromagnetism",
        "Abstract",
    ]
    
    # Select topic based on features
    # bias mapping to physics themes
    if features["visual_complexity"] > 0.72:
        topic = random.choice(["Particle Collision", "Quantum Interference", "Nebula"])
    elif features["movement_level"] > 0.60:
        topic = random.choice(["Wave Mechanics", "Electromagnetism"])
    elif features["emotional_intensity"] > 0.72:
        topic = random.choice(["Black Hole", "Cosmos", "Nebula"])
    else:
        topic = random.choice(topics)
    
    confidence = round(random.uniform(0.65, 0.95), 3)
    
    return topic, confidence
