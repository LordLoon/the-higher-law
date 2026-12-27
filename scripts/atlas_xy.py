"""Atlas X and Y for a PathfinderWiki place.

    python3 scripts/atlas_xy.py Ostenso "Citadel Krane"
    python3 scripts/atlas_xy.py 32.571,-9.364

Reads the coordinates from the wiki page's embedded map and converts them to
pixels on source/content/assets/maps/cheliax-region.webp. The conversion was
fitted to the coastlines and the city dots printed on our map: expect about
30 px of error inland, and more at the edges (Hermea, Absalom).
"""
import html, json, math, re, sys, urllib.parse, urllib.request

COEF = [
    (3002.5028, 2175.3311),
    (24.1566, 2906.9308),
    (79.4523, 119.4289),
    (-114.5837, 111.9037),
    (-186.0680, -245.6107),
    (18.5216, -453.4385),
    (3960.1576, -50.6651),
    (-47.0674, 6.6181),
    (-194.1683, 180.5429),
    (149.9759, 7.3642),
    (521.2849, -170.6736),
    (-11.1051, 22.7117),
    (-342.9778, -139.0299),
    (273.9852, -175.8135),
    (377.2600, 394.8761),
    (323.3454, 136.1006),
    (418.6941, -85.4041),
    (-937.0197, 164.9348),
    (246.3768, -46.5908),
    (160.3564, 199.2196),
    (-669.4916, -34.6188),
]


def to_xy(lat, lon):
    ws = 512 * 2**5.6
    merc = lambda a: (1 - math.log(math.tan(math.pi / 4 + math.radians(a) / 2)) / math.pi) / 2 * ws
    x, y = (lon + 16) / 360 * ws / 1300, (merc(lat) - merc(36.3)) / 950
    terms = [x**i * y**j for i in range(6) for j in range(6 - i)]
    return tuple(round(sum(t * c[k] for t, c in zip(terms, COEF))) for k in (0, 1))


def lookup(page):
    url = "https://pathfinderwiki.com/w/api.php?" + urllib.parse.urlencode(
        dict(action="parse", page=page, prop="text", format="json", formatversion=2, redirects=1))
    req = urllib.request.Request(url, headers={"User-Agent": "atlas-xy/1.0"})
    data = json.load(urllib.request.urlopen(req, timeout=20))
    if "error" in data:
        return None
    text = urllib.parse.unquote(html.unescape(data["parse"]["text"]))
    if m := re.search(r"#location=[\d.]+/(-?[\d.]+)/(-?[\d.]+)", text):
        return float(m[1]), float(m[2])
    if m := re.search(r"#bbox=(-?[\d.]+),(-?[\d.]+),(-?[\d.]+),(-?[\d.]+)", text):
        w, s, e, n = map(float, m.groups())
        return (s + n) / 2, (w + e) / 2
    return None


if __name__ == "__main__":
    for arg in sys.argv[1:]:
        pos = tuple(map(float, arg.split(","))) if re.fullmatch(r"-?[\d.]+,-?[\d.]+", arg) else lookup(arg)
        print(arg, "|", " | ".join(map(str, to_xy(*pos))) if pos else "no coordinates on the wiki")
