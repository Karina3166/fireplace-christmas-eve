# 壁炉边的平安夜 · fireplace-christmas-eve

一个可交互的圣诞小屋网页：Three.js 实时绘制的绒毛小熊、礼盒、小火车、三只袜子、窗帘、雪橇、火焰飞雪与独立的星尘圣诞树，支持鼠标交互与本地手势识别。

## 快速体验

用近期版本的 Chrome / Edge 直接打开根目录的 **`打开圣诞小屋.html`** 即可体验；场景、音乐、字体与手势模型均已内嵌。手势功能需要浏览器允许摄像头访问。

若浏览器限制本地文件的摄像头权限，可在本目录启动本地服务：

```bash
python -m http.server 8000
# 浏览器访问 http://localhost:8000/
```

## 目录结构

| 目录 / 文件 | 说明 |
| --- | --- |
| `01-工程源码/` | 网页交互源码（`src/`）、构建脚本、Blender 主场景（`studio/`）、字体与录音音效（`assets/`）、手势识别依赖（`dev/mp/`） |
| `02-效果预览/` | 小屋、礼盒、火车、小熊、贺卡、雪橇、星尘树等预览截图 |
| `03-视频制作/` | 浏览器录制脚本 `capture.py`、混音脚本 `mix.py`、封面与成片素材 |
| `打开圣诞小屋.html` | 内嵌全部资源的成品页面，双击即可打开 |
| `演示视频.mp4` | 38 秒横屏演示成片（1920×1080、30fps，带配乐与实录音效） |

## 从源码构建

在 `01-工程源码/` 目录运行：

```bash
python build-minimal.py
```

会生成 `index.html` 与 `圣诞贺卡.html`，生成后可复制到外层替换 `打开圣诞小屋.html`。详细的建模、渲染与交互坐标调整方法见 `01-工程源码/README.md`。

## 重新制作演示视频

```bash
python -m pip install -r 03-视频制作/requirements.txt
python -m playwright install chromium
python 03-视频制作/capture.py
python 03-视频制作/mix.py
```

## 素材与许可

- 音效来自 Freesound 的 CC0 现场录音与拟音录音，来源与许可信息见 `01-工程源码/assets/foley/SOURCES.md` 与 `credits.json`。
- 字体许可文件位于 `01-工程源码/assets/` 对应字体旁（OFL）。
- 背景音乐沿用原工程音乐；演示视频使用单独制作的轻钢琴配乐。
