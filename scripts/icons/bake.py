# shapes.py の形に光を当てて、icons/（大きい表示用）・icons/small/（32px 未満用）・icons/icons.json を作り直す
# 要 numpy・scipy・shapely・pillow。このあと npm run build
import base64, io, json, os
from multiprocessing import Pool
import numpy as np
from PIL import Image
import render, shapes

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../icons")
# 3枚の濃淡と、それを塗る色（値を渡さなければ昼の水色）
LAYERS = [("P", "pool", "#6fcbe8"), ("E", "edge", "#17708f"), ("W", "lit", "#ffffff")]


def bake(job):
    id, small = job
    render.SMALL = small
    size = 72 if small else 144
    spec = {k: [render.craft(g) for g in v] if k != "m" else v for k, v in shapes.SPEC_[id].items()}
    lights = render.icon(spec, id in shapes.SEE)
    defs = fills = ""
    for key, name, color in LAYERS:
        im = Image.fromarray((lights[key] * 255).clip(0, 255).round().astype("uint8"))
        b = io.BytesIO()
        im.resize((size, size), Image.BOX).convert("RGB").save(b, "WEBP", quality=60 if key == "P" else 82, method=6)
        data = base64.b64encode(b.getvalue()).decode()
        mask = f"gx-{id}-{key}"
        defs += f'<mask id="{mask}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><image width="24" height="24" href="data:image/webp;base64,{data}"/></mask>'
        fills += f'<path d="M0 0h24v24H0z" fill="var(--gi-{name}, {color})" mask="url(#{mask})"/>'
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><defs>{defs}</defs>{fills}</svg>\n'
    with open(f"{OUT}/{'small/' if small else ''}{id}.svg", "w") as f:
        f.write(svg)


if __name__ == "__main__":
    os.makedirs(f"{OUT}/small", exist_ok=True)
    with Pool() as p:
        p.map(bake, [(n[0], small) for n in shapes.NAMES for small in (False, True)])
    meta = [dict(id=i, name=n, group=g, use=u) for i, n, g, u in shapes.NAMES]
    with open(f"{OUT}/icons.json", "w") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(len(meta))
