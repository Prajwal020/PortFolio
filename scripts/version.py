"""Refresh static asset versions and the service worker shell list. Run from the repository root."""
import hashlib
import json
import re
from pathlib import Path


def digest(file):
    data = Path(file).read_bytes()
    if Path(file).suffix not in {".webp", ".png"}:
        data = data.replace(b"\r\n", b"\n")
    return hashlib.sha256(data).hexdigest()[:10]


scripts = ["gallery.js", "charts.js", "portfolio.js", "retro.js", "os.js", "apps.js", "arcade.js", "os.css", "style.css", "retro.css"]
for file in ("index.html", "404.html"):
    path = Path(file)
    html = path.read_text(encoding="utf8")
    for name in scripts:
        html = re.sub(re.escape(name) + r'(?:\?v=\w+)?(?=")', name + "?v=" + digest(name), html)
    path.write_text(html, encoding="utf8")

assets = ["index.html", "desktop.png", "favicon.svg", "prajwal.vcf", "manifest.webmanifest"] + scripts
assets += [f.as_posix() for f in sorted(Path("assets").rglob("*")) if f.suffix in {".png", ".svg", ".webp"}]
version = hashlib.sha256("".join(digest(f) for f in assets).encode()).hexdigest()[:12]
path = Path("sw.js")
worker = path.read_text(encoding="utf8")
worker = re.sub(r"const cacheName=.*?;", "const cacheName=prefix+'" + version + "';", worker)
worker = re.sub(r"const files=.*?;", "const files=" + json.dumps(assets) + ";", worker)
path.write_text(worker, encoding="utf8")
print("Cache version", version)
