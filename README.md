# Muse Pointer · 指尖秘书与喵喵指针

一款可以离线使用的网页鼠标伴侣。让秘书跟着鼠标走、帮你勾选待办，或者换成会追毛线球的小猫。

[下载源码 ZIP](https://github.com/culudexiu/muse-pointer/archive/refs/heads/main.zip) · [MIT 许可](LICENSE) · [素材说明](CREDITS.md)

解压整个目录后双击 **index.html**，打开互动桌面。先点「播放实录路线」，58 秒以固定机位看完整个模拟桌面，按 Esc 或点击画布随时接手。无需安装、联网或登录。

<img src="assets/desk.jpg" alt="指尖秘书在模拟桌面上打开今日安排" width="600">

## 在桌面上试试

- 双击「今日安排.txt」，或者右键 → 打开方式 → 待办清单。触屏可以长按文件。点圆圈完成一项任务，拖标题栏移动窗口，点红色圆点关闭。
- 右键文件可以制作副本、显示简介或移到废纸篓。拖动副本换位置。副本拥有独立的勾选进度。
- 拖走咖啡杯，试试喝水提醒。按 **+**、**−** 或点「调音量」，再拖左边浮出的音量条。按 **V** 试听下一句，语音默认需要先与页面交互。工作台上的示例文件只存在内存中，刷新或重置会还原。音量只影响本页的合成语音。
- 在空白处按右键接电话，中键比耶，双击比心，滚轮看平板。停止移动约 4.5 秒，她会走到座位坐下。快速来回晃动鼠标能触发跳舞。按 **Y** 在职业装和瑜伽裤之间切换。
- 右上方的「动作图鉴」可以选取姿势。「逐帧预览」能暂停、上一帧、下一帧、半速播放或切换服装。职业装有 8 张不同步态，运动装以 4 张步态循环两遍。

网页桌面由 Canvas 绘制，所有演示操作都局限于页面。项目不会读取或控制操作系统里的文档、鼠标和音量。浏览器可能保存你选择的造型、音量和静音状态。

## 大图模式

从工作台下方点「大图模式」，打开保留的双造型摄影棚，或点「猫咪」试玩猫咪指针。

| 职业装 | 瑜伽裤 |
| --- | --- |
| ![交叠双腿坐在黑色椅子上](assets/preview.jpg) | ![运动造型跳舞](assets/preview-yoga.jpg) |

## 先试这几个动作

1. 在画布里把鼠标从左移到右，停 5 秒。她会走向离自己较近的座位，屈膝坐下。停留时间可选 3 秒、5 秒、10 秒或关闭。
2. 按 **Y** 在职业装和瑜伽裤之间切换。按 **S** 坐下、**C** 半蹲、**R** 来回跑、**D** 跳舞、**W** 站立。手动动作会保持到再次移动鼠标或切换动作。按 **H** 短暂比心。
3. 拖动网页音量滑块后松手，或按 **+ / −**，每次轮换一句回应。按 **V** 试音，点击「静音」关掉声音。仅调整网页内语音。初次使用先点击按钮以允许浏览器发声。
4. 在大图模式点「自动演示」看 27 秒双造型展示。网页尽可能在本机记住手动选择的服装、人物大小、停留时间和音量。

**下载即用**　把整个项目解压到同一个文件夹，双击 `index.html`。免构建，无需 API 密钥或第三方库。页面仅在浏览器内工作。电话、平板和点击都是视觉反馈，不读文件、拨打电话或操控其他应用。

| 入口 | 试试这些操作 |
| --- | --- |
| [模拟桌面](index.html) | 文件、咖啡杯、动作图鉴、逐帧预览、58 秒回放。 |
| [大图模式](studio.html) | 移动鼠标、左键、右键、中键、双击、滚轮。可改人物大小。右上角有 27 秒自动演示，按 Esc 退出演示或暂停。 |
| [喵喵指针](cats.html) | 选花色、拖毛线、轻晃、快速摇动、滚轮翻滚、静置入睡。声音默认关。动作图鉴收录 16 组动作，支持逐帧和骨架预览。 |
| [嵌入示例](example.html) | 试着点按钮、选中文字，验证悬浮层不会接管点击。 |

在 GitHub 网页上点击 HTML 文件会看到源代码，离线试玩请下载并解压整个目录。鼠标体验最佳，触屏上可以用人物页下方的动作按钮。

## 放到你的网站

将 `muse.js` 和 `assets/` 下全部七张 PNG 图片放到网站上，保持相对目录。在 `</body>` 前添加以下代码。

```html
<script src="./muse.js"></script>
<script>
  MusePointer.mount({ size: 176, outfit: "office" }).then((widget) => {
    // 单页应用离开当前页面时可调用 widget.destroy()
    // 也可以把 widget.pause()、widget.resume() 接到开关上
    // widget.setOutfit("yoga") 换装，widget.act("dance") 开始跳舞
    window.myPointer = widget
  })
</script>
```

嵌入版默认无声，试听和语音控制由完整演示页提供。`act` 接受 `sit`、`squat`、`run`、`dance` 和 `stand`。`setOutfit` 接受 `office` 或 `yoga`。`size` 是人物的目标像素高度，视口较小时会自动限制。可通过 `assets: "./images/muse/"` 指定图片目录，保留末尾的斜杠。嵌入版采用透明悬浮层和被动事件监听，保留原光标、链接、滚动和右键菜单。若需要猫咪完整交互，可用普通链接打开 `cats.html`。

## 本地开发

- 可选本地服务器，在项目根目录运行 `python3 -m http.server 8080 --bind 127.0.0.1`，访问 http://127.0.0.1:8080/ 。
- 测试用 Node.js 22，执行 `node --test tests/*.cjs`。运行网页本身不依赖 Node。

## 动作怎么做

`desktop.js` 负责桌面和人物互动，`input.js` 处理鼠标、触屏、键盘与音频。`route.js` 记录两套固定视角演示的输入时间。回放用独立的桌面状态，退出后恢复手动操作前的文件。

`muse.js` 以脚底为锚点，按走过的距离切换行走帧，职业装有八帧，瑜伽裤有四帧循环。点击时用手指在图片内的位置反推站位，靠近边缘时以虚线补足距离。`studio.js` 连接鼠标、动作按钮和自动演示。`cat.js` 用 Canvas 画出猫咪，`play.js` 负责手势、声音和动作图鉴。想更换人物，调整 `muse.js` 顶部的裁切范围和髋部锚点，同时校准指尖坐标。

人物来自 AI 生成的虚构成年角色，动作由多张照片风格的姿势切换而成。快速转身时可能看出换帧。猫咪页尝试将花色、大小、指针模式和声音开关保存在浏览器本地。项目不上传鼠标轨迹，不依赖远程分析服务。

## 许可与致谢

本项目按 [MIT](LICENSE) 提供，代码和随附素材的说明见 [CREDITS.md](CREDITS.md)。灵感来自 Bitan 的 [Cat Cursor](https://www.catcursor.space/)。这是独立实现，未引入该产品的代码、美术、动画帧或音频。

## English

Muse Pointer is a zero-dependency web companion. Open `index.html` for the simulated desktop, `studio.html` for the full-body demo or `cats.html` for the animated cats. Try `example.html` to see the click-through overlay in action. Copy `muse.js` and all seven PNG sheets in `assets/` to embed it on another page. No accounts, backend, API keys or build step. The studio includes 12 prerecorded AI voice replies. The embeddable overlay is silent. All interactions stay on the page. See the MIT license and asset notes.
