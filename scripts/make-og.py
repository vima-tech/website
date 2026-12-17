#!/usr/bin/env python3
"""生成社交分享图 public/og-image.png（1200×630）。改文案或配色后重跑：python3 scripts/make-og.py"""
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
FONT = '/usr/share/fonts/google-noto-sans-cjk-vf-fonts/NotoSansCJK-VF.ttc'

def font(size, bold=True):
    f = ImageFont.truetype(FONT, size)
    try:
        f.set_variation_by_name('Bold' if bold else 'Regular')
    except Exception:
        pass
    return f

im = Image.new('RGB', (W, H), '#ffffff')
d = ImageDraw.Draw(im)
d.text((88, 100), '独立开发者  /  纬蚂科技创办人', font=font(38), fill='#1a1a1a')
d.text((84, 225), '任孟锴', font=font(110), fill='#1a1a1a')
d.text((90, 390), '河北工厂网  ·  MedAtlas  ·  AutoForge', font=font(44), fill='#474c49')
d.text((92, 530), 'mengkai.ren', font=font(28), fill='#474c49')
d.rectangle((92, 202, 154, 210), fill='#4ade80')
im.save('public/og-image.png', optimize=True)
