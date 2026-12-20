# 壁炉边的平安夜

用近期版本的 Chrome 或 Edge 打开「圣诞贺卡.html」，建议启用硬件加速并按 F11 全屏。单个文件已包含场景、音乐、字体和手势模型。仅体验网页不需要 Blender 或 Python。

## 玩法

- 右上角「背景音乐」控制歌曲，「交互音效」单独控制点击声、铃声和火车声。浏览器会分别记住两项设置，首次播放可能需要点击屋内的物件。
- 点击六个礼盒，盒盖依次经历掀开、停留和合上。点击小火车，它会沿弧形轨道前进、短暂停留并倒回起点。三只袜子里各藏着一件小礼物。动画结束后可再次触发。

- 拖动平移，滚轮拉近或拉远，Esc 复位。鼠标指向物件时只改变指针形状。书架是静态布景。右上角「彩蛋」内有清单，可直接点击触发。当前进度保留到刷新为止。
- 点击右后方小窗或月亮，窗帘会自动拉开，三头驯鹿拉着圣诞老人飞过。左右窗帘还可分别点按开合。试试花环、烛台、三只袜子、礼盒、小熊、桌上的可可和贺卡。点击卡片右侧的信纸正文可以改写，点击左下角的回转箭头可以恢复。
- 树顶星星切换灯色。点击树身会落下星光。点击右上方独立入口「星尘圣诞树」进入实时星尘树，可拖动旋转、滚轮缩放。点击「散开」或打开手势后握拳再张开手掌，星尘从中心迸发并显示照片环。横扫转动照片环，捏住拇指和食指查看照片，松开归位。再握拳张开收回。左上角返回小屋。
- 摄像头只有在点击「手势」并授权后才启用，模型在本地运行。如果浏览器限制本地文件摄像头权限，可通过 localhost 或 HTTPS 访问。已用 Chromium 模拟摄像头和关键点测试。
- 默认相册是六张文字祝福卡。点击「照片」可添加、排序、删除个人照片。浏览器保存的照片与文字不会自动写回 HTML。要把照片一起发给别人，请按顺序命名放入 photos 文件夹，在 src/letter.html 中修改 letterBody 的默认正文，然后在工程目录运行 python build-minimal.py。生成的 index.html 与圣诞贺卡.html 内容相同。

## 场景制作

小屋由 Blender 5.3 Python 脚本建模，Cycles 渲染 2560 × 1440 固定机位。木纹、丝绒、石材、毛绒和松枝都由程序制作。网页将主场景与物件变化分区合成，实时绘制窗帘、雪橇、火焰、飞雪、星光和热气。桌椅与墙面、地板一起渲染。拖动和缩放作用于整个房间。支持在画幅内放大和平移，不支持改变房间视角。部分物件用局部画面切换，部分使用声音或光效反馈。粒子树使用独立的 Three.js 场景。

- studio/Christmas.blend 是可编辑的主场景。可在 Blender 中按数字键盘 0 进入相机视图。盒盖、袜口礼物和行驶中的小火车由 src/toys.js 实时绘制，Blender 文件里保留静态列车和开放的盒身。窗帘、雪橇、火苗及闪光由网页绘制，模型中只包含炉火的照明和余烬。
- studio/build.py、details.py、decor.py、polish.py 分别创建房间、家具、装饰和光照。arrange.py 布置房间和相机，surprises.py 设置备用状态。assets/bear.json 来自 bear.py 生成的模型。字体许可位于 assets 中。
- 已附 studio/room.png、surprises.png 和 lights.json，构建网页无需重新渲染。若修改了模型生成脚本，可在工程根目录依次运行以下命令，前两条会重建场景和渲染文件，请先备份手动调整过的 .blend。将 blender 替换成本机程序的完整路径即可。

```
blender -b --factory-startup --python-exit-code 1 -P studio/run.py -- room
blender -b --factory-startup --python-exit-code 1 -P studio/run.py -- surprises
python build-minimal.py
```

若改变相机或物品位置，还需在 src/letter.js 中按 1200 × 675 设计坐标调整交互位置和效果。改动 .blend 后也可以手动将整个房间的两个状态渲染到 studio 目录对应的文件。脚本不会读取手改的 .blend。

dev/gesture_test.py 和 verify.py 为自动检查脚本，使用 Python Playwright 与 Chromium，verify.py 运行前需先构建 index.html。
stability.py 对比指针移动和缩放前后的家具位置，另需安装 opencv-python 和 numpy。

## 小熊与声音

src/noel.js 读取 assets/bear.json 的模型部件，用 Three.js 实时绘制绒毛、眼睛和围巾。点击小熊可看到它歪头、眨眼和挥爪。房间静态渲染只保留小熊在地面上的接触阴影，网页里的动作由关节控制。

src/sounds.js 使用 Freesound 的 CC0 现场录音和拟音录音。24 段音频和来源信息随网页离线打包，详见 assets/foley/SOURCES.md 和 credits.json。小火车前进时播放 Dartcheff 的电池玩具车录音片段，约 1.86 秒，停靠和倒车无声音。noel_test.py 检查小熊动作、书架、名称提示和火车音效，recording_test.py 检查各物品的录音播放和火车往返。
