"""Makes public/fonts/city.woff2: Noto Serif SC Bold with only the characters the park uses in titles and signs.
Run again after changing titles in content.json. Needs fonttools, brotli and a copy of NotoSerifCJK-Bold.ttc (SIL Open Font License).
   python3 tools/make_font.py [path to NotoSerifCJK-Bold.ttc]"""
import glob, os, subprocess, sys
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); src = sys.argv[1] if len(sys.argv) > 1 else "/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc"
text = "".join(open(f, encoding="utf8").read() for f in glob.glob(root + "/public/js/*") + [root + "/public/content.json", root + "/public/index.html"])
chars = "".join(sorted({c for c in text if ord(c) > 0x2000} | {chr(i) for i in range(32, 127)} | set("·é—“”‘’…")))
os.makedirs(root + "/public/fonts", exist_ok=True); open("/tmp/chars.txt", "w", encoding="utf8").write(chars); out = root + "/public/fonts/city.woff2"
subprocess.run([sys.executable, "-m", "fontTools.subset", src, "--font-number=2", "--text-file=/tmp/chars.txt", "--flavor=woff2", "--layout-features=kern,palt", "--output-file=" + out], check=True); print(len(chars), "characters,", os.path.getsize(out) // 1024, "KB")
