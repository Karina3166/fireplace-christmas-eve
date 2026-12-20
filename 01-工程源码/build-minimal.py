# -*- coding: utf-8 -*-
"""构建单文件页：内联 Three.js、MediaPipe 手部骨架（bundle+wasm+模型）、照片、BGM。

MediaPipe 资源放在 dev/mp/。构建时：
  - vision_bundle.mjs 末尾的 export{...} 改写成 globalThis.__MP={...}，变普通脚本；
  - 字幕、贺卡、实时树景、字体和冰湖图像读自 src 与 assets；
  - wasm 与模型 gzip 后 base64 内联，页面运行时用 DecompressionStream 还原；
  - wasm 交给 MediaPipe 的方式是 Blob URL，模型走 modelAssetBuffer（内存）。
"""
import base64, gzip, io, json, os, re, sys

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(errors='replace')

base = os.path.dirname(os.path.abspath(__file__))
MP = os.path.join(base, "dev", "mp")

tpl = io.open(os.path.join(base, "minimal2.template.html"), encoding="utf-8").read()
three = io.open(os.path.join(base, "three.min.js"), encoding="utf-8").read()
hand_core = io.open(os.path.join(base, "src", "hand-core.js"), encoding="utf-8").read()
hand_track = io.open(os.path.join(base, "src", "hand-track.js"), encoding="utf-8").read()
bgm = base64.b64encode(open(os.path.join(base, "bgm-64k.m4a"), "rb").read()).decode("ascii")
uri = "data:audio/mp4;base64," + bgm

EXTS = (".jpg", ".jpeg", ".png", ".webp")
MIME = {".png": "image/png", ".webp": "image/webp"}


def photos_js():
    d = os.path.join(base, "photos")
    files = sorted(f for f in os.listdir(d) if f.lower().endswith(EXTS)) if os.path.isdir(d) else []
    items = []
    for f in files:
        p = os.path.join(d, f)
        size = os.path.getsize(p)
        if size > 1.6 * 1048576:
            print("WARN %s %.1f MB，建议压到 1.6 MB 内" % (f, size / 1048576.0))
        mime = MIME.get(os.path.splitext(f)[1].lower(), "image/jpeg")
        b64 = base64.b64encode(open(p, "rb").read()).decode("ascii")
        items.append({"src": "data:%s;base64,%s" % (mime, b64),
                      "name": os.path.splitext(f)[0]})
        print("photo  %-28s %6.1f KB" % (f, size / 1024.0))
    if not items:
        print("photos/ 为空 → 页面显示冬日插画")
    return "window.__PHOTOS=" + json.dumps(items, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + ";"


def mp_js():
    """bundle（改写 export）+ 两个 gzip base64 载荷 + 我们自己的两个模块。"""
    need = ["hand_landmarker.task", os.path.join("wasm", "vision_wasm_internal.wasm") ,
            os.path.join("wasm", "vision_wasm_internal.js"), "vision_bundle.mjs"]
    for n in need:
        p = os.path.join(MP, n)
        if not os.path.exists(p):
            sys.exit("缺 MediaPipe 资源：" + p)

    bundle = io.open(os.path.join(MP, "vision_bundle.mjs"), encoding="utf-8").read()
    m = re.search(r"export\s*\{([^}]*)\}\s*;?\s*(?://# sourceMappingURL=.*)?\s*$", bundle)
    if not m:
        sys.exit("在 bundle 里找不到 export{...}，MediaPipe 版本可能变了")
    pairs = []
    for part in m.group(1).split(","):
        part = part.strip()
        if not part:
            continue
        if " as " in part:
            a, b = [x.strip() for x in part.split(" as ")]
            pairs.append("%s:%s" % (b, a))
        else:
            pairs.append("%s:%s" % (part, part))
    # 包一层 IIFE：bundle 是压缩过的，里面也用 $ 这类短名字，
    # 直接摊平到全局会和页面自己的 $ 冲突（SyntaxError: Identifier '$' has already been declared）
    bundle = ("(function(){\n" + bundle[:m.start()] + "\nglobalThis.__MP={" + ",".join(pairs) + "};\n})();")
    bundle = bundle.replace("//# sourceMappingURL=vision_bundle_mjs.js.map", "")

    wasm_p = os.path.join(MP, "wasm", "vision_wasm_internal.wasm")
    if not os.path.exists(wasm_p):
        wasm_p = os.path.join(MP, "vision_wasm_internal.wasm")   # 旧布局兜底
    wasm = open(wasm_p, "rb").read()
    model = open(os.path.join(MP, "hand_landmarker.task"), "rb").read()
    wasm_b64 = base64.b64encode(gzip.compress(wasm, 6, mtime=0)).decode("ascii")
    model_b64 = base64.b64encode(gzip.compress(model, 6, mtime=0)).decode("ascii")
    print("mp  bundle %.0fKB  wasm %.1fMB→%.1fMB(gz)  model %.1fMB→%.1fMB(gz)"
          % (len(bundle) / 1024.0, len(wasm) / 1048576.0,
             len(gzip.compress(wasm, 6, mtime=0)) / 1048576.0,
             len(model) / 1048576.0, len(gzip.compress(model, 6)) / 1048576.0))
    return ("%s\nwindow.__MP_WASM_GZ=\"%s\";\nwindow.__MP_MODEL_GZ=\"%s\";\n%s\n%s"
            % (bundle, wasm_b64, model_b64, hand_core, hand_track))


def main():
    loader = io.open(os.path.join(MP, "wasm", "vision_wasm_internal.js"), encoding="utf-8").read()
    page = tpl
    for name in ("sleigh.js","winter.js","winter.css","letter.html","letter.css","letter.js","adorn.js","tree.js"):
        flag = "<!--__letter.html__-->" if name=="letter.html" else "/*__"+name+"__*/"
        assert flag in page,flag
        page = page.replace(flag,io.open(os.path.join(base,"src",name),encoding="utf8").read(),1)
    page=page.replace('/*__TOYS__*/',io.open(os.path.join(base,'src','toys.js'),encoding='utf8').read())
    for marker,n in [('/*__NOEL__*/','src/noel.js'),('/*__SOUNDS__*/','src/sounds.js'),('__BEAR__','assets/bear.json')]:
        assert marker in page, marker
        page=page.replace(marker,io.open(os.path.join(base,n),encoding='utf8').read(),1)
    import wave, json
    audio_dir=os.path.join(base,'assets','foley')
    with io.open(os.path.join(audio_dir,'credits.json'),encoding='utf8') as f:
        credits=json.load(f)
    samples={}
    for key in credits:
        with wave.open(os.path.join(audio_dir,key+'.wav'),'rb') as f:
            assert (f.getframerate(),f.getnchannels(),f.getsampwidth())==(32000,1,2)
            samples[key]=base64.b64encode(f.readframes(f.getnframes())).decode('ascii')
    page=page.replace('__RECORDINGS__',json.dumps(samples)).replace('__RECORDING_CREDITS__',json.dumps(credits))
    def asset(name,mime):
        return "data:"+mime+";base64,"+base64.b64encode(open(os.path.join(base, "assets",name),"rb").read()).decode()
    for name in ("GreatVibes","MaShanZheng","NotoSerifSC"):
        page=page.replace("__FONT_"+name+"__",asset(name+".ttf","font/ttf"))
        notice=io.open(os.path.join(base,"assets",name+"-OFL.txt"),encoding="utf8").read()
        page=page.replace("</head>",'<script type="text/plain" id="licence-'+name+'">\n'+notice+'\n</script>\n</head>')
    for k in ("room","surprises"):
        data=open(os.path.join(base,"studio",k+".png"),"rb").read()
        page=page.replace("__"+k.upper()+"__","data:image/png;base64,"+base64.b64encode(data).decode("ascii"))
    page=page.replace("__LAMPS__",io.open(os.path.join(base,"studio","lights.json"),encoding="utf8").read())
    for ph in ("/*__THREE_INLINE__*/", "/*__MP_INLINE__*/", "/*__MP_WASM_JS__*/",
               "/*__PHOTOS_INLINE__*/", "__BGM_DATA__"):
        if ph not in page:
            sys.exit("模板缺占位符 " + ph)
    html = (page.replace("/*__THREE_INLINE__*/", three, 1)
               .replace("/*__MP_INLINE__*/", mp_js(), 1)
               .replace("/*__MP_WASM_JS__*/", loader, 1)
               
               .replace("/*__PHOTOS_INLINE__*/", photos_js(), 1)
               .replace("__BGM_DATA__", uri, 1))
    for name in ("index.html", "圣诞贺卡.html"):
        io.open(os.path.join(base, name), "w", encoding="utf-8", newline="\n").write(html)
    print("built %s  %.2f MB" % (name, len(html.encode("utf-8")) / 1048576.0))


if __name__ == "__main__":
    main()
