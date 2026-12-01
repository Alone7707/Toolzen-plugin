# 屏幕录制（ToolZen 插件）

全屏 / 窗口 / 区域三种录屏模式：倒计时、扬声器与麦克风混音、鼠标指针与点击按键高亮，
**开始录制弹出浮在桌面最顶层的录像控制器**，按 F10 或点控制器上的「结束」停止并保存视频。

```
src/
  App.vue                    外壳：模式切换、源与预览、录制状态机、保存与结果；
                             置顶控制器窗口那一侧也只渲染一条控制条（同一份产物，两种身份）
  main.js                    导出根组件
  components/
    AppHeader.vue            顶部单行：三个模式 Tab + 设置入口（窄窗只留图标）
    ScreenPreview.vue        全屏模式：整屏预览 + 红色高亮边框 + 录制中徽标
    ScreenPicker.vue         全屏模式：多屏时选择录制哪一块屏幕
    RegionPick.vue           区域模式（首选）：调宿主覆盖层，在**真实桌面**上框选
    RegionOverlay.vue        区域模式（降级）：插件窗口内拖选区的画布
    WindowList.vue           窗口模式：可录制窗口列表、搜索、选中行红色录像机标记
    SettingsPanel.vue        右侧配置栏：按模式动态增减配置项 + 开始录制（全屏 / 窗口模式；区域模式不渲染）
    SettingsPage.vue         设置页：录制默认值、保存位置说明、快捷键
    RecordingBar.vue         **录像控制器**：置顶悬浮形态与窗口内降级形态共用一份实现
    ResultPanel.vue          结果页：录像预览、时长容量、保存 / 定位 / 复制路径
    UiCheck.vue              勾选框：橙色实心 + 白色对勾
    UiIcon.vue               图标集：内联 SVG，无图标库依赖
  lib/
    bridge.js                宿主能力封装：探测、取流多路降级、保存、快捷键、置顶控制器
    recorder.js              录制引擎：编码格式探测（首选 MP4）、MediaRecorder 生命周期、倒计时、格式化
    compositor.js            画面合成：按选区真实裁剪 + 操作高亮涟漪
    webm.js                  WebM 时长修补（**仅 WebM 用**）：把真实时长按 EBML 写回 Info，让进度条可拖
    saveTarget.js            保存目标：三平台视频目录、降级链、路径拼接
    prefs.js                 偏好：默认值、按模式裁剪、持久化
    screens.js               屏幕目录：把显示器清单变成可选的屏幕列表 + 合成采集源 id
    region.js                区域坐标换算：DIP 屏幕坐标 → 采集流像素（含混合 DPI / 跨屏）
```

## 录制中的置顶悬浮控制器（本次需求）

> 需求原文：**「点击开始录制时，弹出一个悬浮在顶层的录像控制器，停止录制才消失。」**

开始录制 → 桌面上弹出一条控制条（计时 / 容量 / 模式 / F10 提示 / 结束按钮），
它**浮在所有应用之上**，停止录制才消失。

### 为什么必须由宿主开窗

渲染层做不出「浮在顶层」：`alwaysOnTop`、`transparent`、`frame:false`、`skipTaskbar`
全是 `BrowserWindow` 的构造期参数，`window.open()` 的 feature 白名单里没有它们。

所以分工是：**窗口能力归宿主，样式归插件** —— 宿主开一个透明置顶小窗，
把**本插件自己的产物**加载进去；插件靠 `getWindowType() === 'float'` 认出自己这一侧，
只渲染那一条控制条。样式只写一遍，两种形态共用 `RecordingBar.vue`。

完整的宿主改动清单（含可直接照抄的主进程代码）见
**[HOST-API-FLOAT-CONTROL.md](./HOST-API-FLOAT-CONTROL.md)**；
宿主落地情况与回执见 **[HOST-API-FLOAT-CONTROL-DONE.md](./HOST-API-FLOAT-CONTROL-DONE.md)**。

### 宿主已开放这一组接口（当前状态）

宿主已在 `api.floatWindow` 下实现并推送（ToolZen `7057004`），权限沿用 `screen:capture`，
所以 `manifest.json` 必须声明它，否则 `open()` 会被渲染层权限门拦下、
插件静默退回窗口内控制条（不报错，但功能不生效）。

> **⚠ 光有 `7057004` 还不够，必须带上宿主 `6452a92`。**
> 前一个提交里，置顶窗在**主窗口**里根本开不出来（插件点「开始录制」毫无反应）。
> 根因是宿主解析插件身份只认 `pluginWindowContexts` 与 `payload.pluginCode`，
> 而主窗体**从来没被登记进那张表**，payload 又被两处丢掉：
> `openPluginFloatWindow` 里写死了 `resolvePluginWindowRequest(senderId, null)`，
> 渲染层的 `open/close/post` 也没带 `pluginCode`。
> 三个后果：开不出来 / 计时推不过去（永远停在 00:00）/ 停止录制时控制器关不掉
> （它不在任务栏，会永久留在屏幕上）。`6452a92` 已修，并给宿主烟测补了
> 一条不依赖脚手架的断言（原来那条烟测自己塞了上下文，所以全绿却测不出这个缺陷）。
> 详见 **[HOST-API-FLOAT-CONTROL-VERIFIED.md](./HOST-API-FLOAT-CONTROL-VERIFIED.md)**。

三处必须知道的平台行为（宿主实测，已影响本组件的写法）：

| 现象 | 原因 | 插件侧对策 |
| --- | --- | --- |
| 请求 `392×60` 实得 `396×65` | 无边框 + 透明窗在 Windows 上有非客户区 | 控制条用 `height: 100%` 自适应，**不按内容精确算高** |
| 拖动时窗口会逐帧变大 | `getBounds()` 读回来再写回去会累加 | 宿主已修（拖动会话记住尺寸、只推位置），插件只管发三个信令 |
| 点击穿透需要 `setIgnoreMouseEvents` | 宿主当前未开 | 控制条整条可交互，没做「只有按钮可点」的局部穿透 |

### 三个必须交代的设计决定

**① 材质用深色半透明，不用实心色块。**
它是一层浮在**任意桌面内容**之上的功能层：实心块在浅色桌面上会读成一个突兀的补丁，
半透明 + 背景模糊才始终读作「浮在上面的一层」。深色而非浅色，是因为它背后可能是
白底文档 —— 浅色材质叠上去直接糊掉（同一层不该再叠浅色）。
高光边（`inset 0 1px 0`）不能省：没有它，深色半透明块会读成脏斑而不是玻璃。

**② 停止录制时**先**关控制器，再恢复主窗口。**
反过来的话，用户会看到控制条从刚显示出来的主窗口上面划过去。

**③ 关不掉比开不出来严重得多。**
这个窗口不在任务栏、也没有别的关闭入口，一旦漏关就是**屏幕上永久留一条浮着的控制条**，
只能重启客户端。所以「关闭」和「恢复窗口」一起放进 `releaseSessionHold()` 这个统一收尾里，
正常结束 / 开始录制失败 / 插件退出三条路径都绕不过它。

### 失联要如实说，不能假装还在录

控制器与主窗口是**两个渲染进程**，中间靠宿主转发。主窗口那边一旦被卸载或转发断了，
控制器会永远停在最后一帧上显示「还在录」—— 用户以为在录，其实早断了。
所以主窗口每 2 秒推一次心跳，控制器每 2 秒查一次「上次收到消息是多久以前」，
超过 6 秒就改口成「与录制窗口失联」。

> 这里踩过一个真缺陷：最初只写了「收到消息就置为连通」，**没有任何地方置为断开**，
> 于是那句「失联」永远不可能出现——代码注释承诺的行为和实际行为不一致，
> 而这种不一致在界面上表现为「一切正常」，最难发现。现在有看门狗定时器，
> 并由 `check-recording-control.mjs` 的 F 段真的掐断转发等 9 秒来钉住它。

### 顺带修掉的一个真问题：控制器弹出后主窗口也敢收起了

原先只有「全局 F10 注册成功」才敢收起主窗口 —— 因为窗口内的「结束录制」按钮是唯一兜底。
而**裸 F10 被宿主拒绝是常态**（官方要求全局快捷键至少带一个修饰键），
于是多数用户其实一直停在「只收缩窗口」那条降级路径上。

现在控制器上就有一个「结束」按钮，且它浮在所有应用之上、一定点得到，
所以判据放宽成 `floated || shortcutReady`：控制器弹出来了就照样收起主窗口。

### 起录必须晚于收起窗口（否则封面是插件画面）

**MediaRecorder 录下的第一帧就是视频封面。** 而收起窗口是异步的：渲染层发完 IPC
就返回了，主进程那边才真正 `hide()`，这中间采集管线里还压着几帧「窗口还在」的画面。

原实现把 `session.start()` 排在收起窗口**之前**，于是封面必然是插件自己的界面。
现在顺序改成 **注册 F10 → 弹控制器 → 收起窗口 → 等画面稳定 → 起录**。

等待用的是 `waitForCaptureSettled()`（`lib/recorder.js`），判据是**时间与真实新帧两条都满足**：

| 只看时间 | 只看帧数 | 两条都要 |
| --- | --- | --- |
| 机器繁忙、或 hide 在 IPC 队列里排队时不够，封面照样脏 | 那几帧可能在窗口消失**之前**就产出了，数够也不代表画面干净 | 100ms（≈30fps 下 3 帧）+ 确认 2 帧新画面，总预算 300ms 兜底 |

三个必须交代的点：

- **降级路径不等**。收不起窗口时（既没控制器、F10 也注册不上）画面里始终有窗口，
  等也没用 —— 那是降级本身的代价，不该假装解决了、也不该白等 100ms。
- **等待期间要防「起了录却没人停」**。这段时间用户完全可能按 F10，而那时
  MediaRecorder 还没建起来：直接 stop 会拿到 null，紧接着的 start 会在没人管的情况下
  真的开录（界面回了结果页，录制还在后台跑）。所以加了 `startGate`，`handleStop` 先等它放行。
- **等待期间要防组件被卸载**。多了这个 `await` 就多了一个窗口：期间插件被切走会触发
  `stopCapture()` 把 `session` 置空，再 `session.start()` 就是对着 null 调方法。
  所以起录前重新确认 `session` 与 `stage`。

断言见 `check-record-start-order.mjs`（9 项，给 hide 与 MediaRecorder 打点验真实先后）
与 `check-cover-frame.mjs`（3 项，**真的解出成品首帧**看它不是黑帧）。

### 结束录制自动保存到系统视频目录

**三平台都有视频目录**，但名字不同，而且**插件自己算不出来**：

| 平台 | 实际目录 | 展示名 | 可靠性 |
| --- | --- | --- | --- |
| Windows | `%USERPROFILE%\Videos` | 视频 | 稳定 |
| macOS | `~/Movies` | **影片** | 稳定 |
| Linux | `XDG_VIDEOS_DIR` | 视频 | **可能没配** |

> 最容易写错的一处：macOS 是 **Movies**，不是 `Videos`。硬编码 `Videos` 会得到一个
> 不存在的路径。Linux 是唯一不可靠的（最小化安装 / 容器里 `XDG_VIDEOS_DIR` 常常没配）。

插件跑在渲染进程里，**拿不到** `app.getPath`、也拿不到用户主目录（实测宿主 preload 里
`getPath` / `videos` 出现 0 次），所以目录只能靠两条路来：**宿主给**
（`api.getStandardPaths`，宿主已实现）或**用户选一次并记住**。

> 早期版本会显示「未找到系统视频目录」—— 那是因为当时宿主**没有任何**路径类接口，
> 插件确实算不出来。宿主补上 `system:standard-paths` 后已解决（实测返回
> `C:\Users\<用户>\Videos`，即 `%USERPROFILE%\Videos`）。

三级降级，任何一级都不会静默丢文件：

| 情况 | 行为 |
| --- | --- |
| ① 宿主给了 `videos` | 写入 `<视频目录>/录屏/<文件名>`，零配置 |
| ② 宿主没给，但用户选过目录 | 写入 `<用户目录>/录屏/<文件名>` |
| ③ 都没有 | **不猜路径**；结果页提示「未找到系统视频目录，请点保存录像」，手动保存可用 |

三个必须交代的实现点：

- **自动保存前必须补一次 `file.grant`**。宿主写入护栏只认「本次会话授权过的路径」，
  而授权是**会话级**的（主进程内存 Set，不落盘），客户端重启就没了。漏掉这一步，
  重启后第一次自动保存会静默失败成「保存失败」，用户根本不知道是授权问题。
- **失败绝不静默**。用户以为「自动保存」= 一定有文件；若失败时只显示一句「保存失败」，
  他很可能直接关掉插件，录像就真丢了。所以结果页写明「自动保存失败（原因），
  录像还在内存里，请点保存录像」。
- **不 await 保存**。大文件写入要几秒，卡在停止录制那里会让界面看起来「没反应」。
  结果页先渲染，保存在后台跑。

结果页的「保存录像」按钮在自动保存成功后变成**「另存为」且不禁用** ——
自动保存是插件替用户选的目录，他很可能想再存一份到别处。

回归：`check-save-target.mjs`（57 项，三平台映射与降级链）、
`check-auto-save.mjs`（16 项，真录一段验落盘路径 / 授权顺序 / 失败分支）、
`check-save-settings.mjs`（15 项，设置页开关与目录选择）。

### 输出格式：MP4（H.264 + AAC）

成品默认是 **MP4**，容器里是真 H.264 + AAC —— ffprobe 实测：

```
format: mov,mp4,m4a,3gp,3g2,mj2   duration: 6.27
video:  h264 / High
audio:  aac  / LC
```

换成 MP4 的过程里有两个**必须写对**的地方，都是实测踩出来的：

**① codec string 必须写全，不能写 `h264` / `aac`。**

| 声明的 mimeType | `isTypeSupported` |
| --- | --- |
| `video/mp4;codecs=h264,aac` | **false** |
| `video/mp4;codecs=avc1.42E01E,mp4a.40.2` | true |
| `video/mp4;codecs=h264` | **false** |

Chromium 只认 RFC 6381 的完整形态（`avc1.<profile><level>`）。**这正是过去
「候选表里明明写了 MP4、实际却总是录成 WebM」的原因** —— 探测永远失败，
一路落到 WebM 分支。

**② 音频编码也必须写进 mimeType。**

只写 `codecs=avc1.640028`（不写音频）而流上有音轨时，Chromium 会把
**Opus 塞进 MP4 壳**（ffprobe 确认 `audio: opus`）。那是「MP4 壳装 WebM 芯」，
在 Windows 播放器 / 剪辑软件 / 手机上照样放不了 —— 兼容性比纯 WebM 还差，
正好违背换 MP4 的初衷。而写全 `mp4a.40.2`、流上却没音轨时**不会报错**，
正常录成「只有 H.264」的 MP4，所以可以**无条件**带上音频编码。

| 情况 | 结果 |
| --- | --- |
| 有音轨 + 声明 `mp4a.40.2` | ✅ h264 + **aac** |
| 有音轨 + **不**声明音频 | ⚠️ h264 + **opus**（MP4 壳装 WebM 芯，兼容性反而更差） |
| 无音轨 + 声明 `mp4a.40.2` | ✅ h264，且不会凭空多出音轨 |

**③ 只有 WebM 需要补时长。**
MP4 是结构化容器，实测录 2s 得到 `duration=2.017`，有限且可 seek，
**不需要** WebM 那套 EBML 补丁（套上去反而会破坏结构）。
所以 `webm.js` 只在 mimeType 匹配 `/webm/i` 时才跑。

回归：`check-mp4-format.mjs`（11 项，容器与扩展名）、
`check-mp4-codecs.mjs`（10 项，**把成品写到磁盘用 ffprobe 读真实编解码器** ——
只看扩展名会放过「Opus 装进 MP4」这种假通过）。

### 无障碍：减弱动效 ≠ 什么都不做

| 偏好 | 行为 |
| --- | --- |
| `prefers-reduced-motion: reduce` | 停掉扩散环与保存闪烁，**保留**红点、计时与配色（状态表达不能丢） |
| `prefers-reduced-transparency: reduce` | 材质改实心（低视力场景下半透明反而降低可读性） |
| `prefers-contrast: more` | 实心底 + 明确描边 + 纯白文字 |

> 无头 Chromium 默认把 `prefers-reduced-motion` 与 `prefers-reduced-transparency`
> 都报成 **true**（实测）。所以自检底座用 `Emulation.setEmulatedMedia` 显式声明成
> `no-preference` —— 否则断言「材质是半透明的」测到的其实是「减弱透明」那条分支。

### 骨架契约：控制器也必须有非 scoped 兜底

置顶控制器窗口里**只有这一条东西**，所以它的样式失效是最危险的一种：
主界面塌了用户看得出「布局坏了」，这里塌了用户看到的是**桌面上什么都没有** ——
既不知道在录，也点不到「结束」，只能去按 F10。

实测（挂载后抹掉 `data-v-*`）：scoped 一旦失效，控制条会退化成
`display:block` + 透明底 + 无圆角的一根**隐形条**。
所以它的布局、材质与按钮可点性都在非 scoped 块里兜了一份，
`check-recording-control.mjs` 的 E 段专门钉住这条。

断言见 `check-recording-control.mjs`（**54 项**）：静态校验、弹出（含排除自身采集 /
不抢焦点）、状态同步、在悬浮窗里点结束能真停下、停录后置顶窗被关掉、宿主没开放时
如实降级、无障碍两条分支、拖动三个信令、scoped 失效不散架、
**失联看门狗真的会改口**、**宿主真实悬浮窗 DOM 链里不被挤扁**。

另有一份**跨仓库交叉验证** `check-host-float-contract.mts`（22 项）：
它把宿主的 `pluginApi.ts` 与插件的 `bridge.js` **两份真代码**接在一起跑
（只桩掉最底层的 `window.toolzen`），验证「插件的每次调用都真的打到宿主接口上」。
这份断言存在的理由：插件自己的 44/54 项用的是**我手写的假宿主**，
它通过只能证明「实现与我的假设一致」，证明不了「与真实宿主一致」。

## 三个模式的差异

| | 全屏录制 | 窗口录制 | 区域录制 |
| --- | --- | --- | --- |
| 默认选中 | ✅ **每次进入都默认选它** | — | — |
| 左侧 | **选中显示器的实时画面** + 红色高亮边框（多屏时下方带「录制屏幕」选择器） | 可录制窗口列表（选中行红色录像机） | 未框选：引导去真实桌面拖；框选后：结果回执条 + **红框内该区域实时画面** |
| 右侧配置栏 | ✅ 完整 | ✅ 完整 | ✅ **框选完成后自动展开**（未框选时不占宽度） |
| 录屏倒计时 | ✅ 3–9 秒，默认 3 秒 | ❌ 已明确录制目标，取消 | ❌（用悬浮栏保持轻量） |
| 声音录制 | 扬声器 / 麦克风 | 扬声器 / 麦克风 | 扬声器 / 麦克风（框选前在悬浮栏，框选后在右栏） |
| 操作录制 | 鼠标指针 / 点击 / 按键 | **仅鼠标指针** | 鼠标指针 / 点击 / 按键 |
| 开始录制 | 右下角红色按钮 | 右下角红色按钮 | 悬浮栏按钮（框选前）／右栏按钮（框选后） |
| 录制画质 | ✅ 流畅 / 标准 / 高清 | ✅ | ✅（框选后在右栏设置） |
| 录制中 | **桌面置顶控制器**（三种模式一致） | 同左 | 同左 |

### 窗口录制：右侧实时预览选中的窗口

窗口列表只给标题和图标，**同名窗口很容易选错**（多个「设置」「终端」，浏览器标题又长又像）。
所以窗口模式做成**左列表 + 右预览**两栏，选中哪个窗口，右边就实时播它的画面，
底部给出窗口标题与**实时分辨率**（窗口缩放后分辨率会变，跟着更新）。

两个实现要点：

- **列表宽度写死（268px，窄窗 216px）**，不让它按内容撑开。窗口标题可以长到上百字符，
  按内容定宽会把预览挤没——这和「右栏被挤出容器」是同一个坑。
  注意选择器要写成 `.sr-root .sr-window-mode .window-list`（两级）：单写一个 class 会被
  后面同优先级的 `.sr-root .window-list { flex: 1 1 auto }` 压掉，列表又变回可伸长的。
- **点第一个窗口必须有反应**。进入窗口模式时 `ensureSelection()` 已经默认选中了第一个窗口，
  但它那一路**没有取流**（取窗口流要用户手势）。若 `handleSelectSource` 写成
  `id === selectedSourceId` 就早退，用户点第一行会「毫无反应」、右侧永远空白。
  所以判据是「同一个源**且已有活流**」才跳过。

断言见 `check-window-preview.mjs`（20 项）：未选中→引导态、选中→真出画（含视频尺寸与分辨率）、
列表宽度固定、两栏不溢出、窄窗仍可用、宿主不支持枚举时如实说明。

### 区域录制：框选完成后自动出面板 + 红框内预览

框选是这一步的终点，所以框完立刻：**自动展开右侧配置栏**（不用再去点右上角「设置」），
并在**红框内实时预览该区域的画面**。

- 预览复用录制用的 `createRegionCompositor`（`lib/compositor.js`）——**同一套裁剪代码**。
  这样「所见即所得」是可验证的，不会出现「预览是这块、录出来偏几像素」这种只有回放才发现的问题。
- 预览里那块 canvas 的尺寸**就是**选区像素（如 `640 × 400`），断言直接拿它当证据。
- 面板出现后，底部悬浮栏让位（`show-float-bar`），不重复摆一份勾选项。
- 面板状态与 `settingsOpen`（整页设置）**分开存**：语义不同，混用会互相踩。
  切模式或清除选区时收回，回到引导形态。
- 合成器的输入 video **不能用 `display:none`**：不渲染的元素不解码，`videoWidth` 永远是 0、
  `loadedmetadata` 也不来，表现为「有红框但没画面」。要用「1×1 + 透明 + 移出视口」的方式藏
  （和 `.capture-video` 一样）。

断言见 `check-region-pick-e2e.mjs`（29 项），其中 B2 段专测这两条。

### 默认模式固定为全屏（模式不跨次记忆）

**每次进入插件都停在「全屏录制」**，不跟随上次用过的模式。

这一点和其余偏好不同：画质、帧率、声音、操作**会**记住，只有模式**不**持久化。
原因很直接——模式一旦被记住，上回在窗口或区域模式退出，下次进来就不是全屏，
与「默认全屏录制」的要求冲突。

实现上两处要同时改，缺一个都会漏：

- `persistPrefs()` **不写** `mode`；
- `loadPrefs()` 会 `delete merged.mode`，**丢弃**老记录里残留的 `mode`
  （否则老用户升级后仍会被旧值带走），再取「宿主配置 `defaultMode` → 内置默认（全屏）」。

断言见 `check-default-mode.mjs`：覆盖「全新进入」「切到别的模式后再进入」
「存储里残留旧 mode」三种情形，并确认**其它偏好仍然被保留**（不能为了改模式把用户设置一起清了）。

### 全屏录制 = 单块显示器，不是「所有屏幕」

「全屏」指的是**某一块显示器的全屏**，不是把多台显示器拼成一张超宽画面。
插件因此**一定带上选中屏幕的 `sourceId`** 去取流：

- 不传 `sourceId` 时，Electron 的旧式桌面约束抓的是**整个桌面**（多屏会被拼在一起）；
- 传了才真正锁定某一块屏幕。

多屏时预览下方出现「录制屏幕」胶囊行（`ScreenPicker.vue`），列出每块屏幕的分辨率、
标出主屏；**单屏时不显示**——没有可选项，多一行只是噪音。

#### 宿主没有屏幕枚举能力时，sourceId 由插件自己合成

这是本模式最关键的一处设计，也是「全屏录到了所有屏幕」这个缺陷的修复点。

**问题**：ToolZen 宿主**没有开放** `desktopCapturer.getSources`（在 `app.asar` 里核实过，
只有 `screen:all-displays` 这类显示器接口）。而插件早期把「能选屏幕」等同于
「宿主能枚举屏幕源」，于是判定不能选 → 不带 `sourceId` → 落到旧式桌面约束的整屏兜底
（`kFullDesktopScreenId`），**多屏就被拼成一张录了下来**。

**解法**：Electron 的旧式采集其实**接受插件自己拼的 sourceId**。依据（均已核对上游源码）：

| 事实 | 出处 |
| --- | --- |
| 采集源字符串格式是 `screen:<id>:<window_id>`，屏幕的 `window_id` 恒为 0 | `content/public/browser/desktop_media_id.cc` 的 `Parse()` / `ToString()` |
| 旧式 `getUserMedia` 走 `HandleUserMediaRequest` → `GetScreenId()` → `DesktopMediaID::Parse()` | `shell/browser/web_contents_permission_helper.cc` |
| Windows 上 `<id>` 就是 `EnumDisplayDevices` 的设备下标 | webrtc `GetScreenList()` 返回 `device_index`；GDI 与 DirectX 采集器按同一套下标寻址 |

所以只要宿主给出显示器清单（`getPrimaryDisplay` / `getAllDisplays`，ToolZen **有**），
插件就能自己造出可用的 `screen:<下标>:0`，从而真正锁定某一块屏幕。
实现见 `src/lib/screens.js`。

**一个必须交代的假设**：`getAllDisplays()` 走 `EnumDisplayMonitors`，而采集侧走
`EnumDisplayDevices`。两者都从主显示器（`\\.\DISPLAY1`，下标 0）开始，
绝大多数机器一致，但**不是规范保证**。因此插件在取到画面后会**核对实际分辨率**
（`matchScreenBySize`）：若选中的是 A、画面却是 B，就交换两者的 sourceId 让标签与
真实画面对齐，并用纠正后的 id 重取一次。两块同型号显示器分辨率相同时无法区分，
此时**宁可不改**——用户的标签不会被乱动。

> 换句话说：能确定就自动纠正，不能确定就保持保守，绝不假装知道。

两处**刻意**的差异，都不是遗漏：

- 「操作录制」在窗口模式只留鼠标指针：窗口内的点击与按键录制策略不同。
- 区域模式**没有右侧配置栏**：参考图里它就是「覆盖层 + 贴住选区底部的轻量悬浮栏」。
  再摆一套同样的勾选项既冗余、又要把选区挤窄（剩下的宽度只有 482px 而不是 751px）。
  画质这类「不需要边看边调」的项留在设置里，悬浮栏只放调完立刻开录的那几项。

## 录制是怎么实现的

按「先探测、再降级」的顺序尝试，任意一路成功即可：

| 顺序 | 通道 | 依赖 |
| :-: | --- | --- |
| ① | 宿主直接返回 `MediaStream` | 宿主开放 `capture.getStream` 类接口 |
| ② | 旧式桌面约束 + 指定 sourceId | **Electron 渲染层**；sourceId 由插件自造（见上节），无需宿主枚举 |
| ③ | 旧式桌面约束（整屏） | **Electron 渲染层**，宿主不用改任何东西 |
| ④ | 标准 `getDisplayMedia` | 宿主安装 `setDisplayMediaRequestHandler` |

第 ② 路是**精确采集**：带上 `sourceId` 才能锁定「某一块屏幕」或「某个窗口」。
第 ③ 路是兜底，只抓整个桌面（多屏会拼成一张），**仅在宿主既不能枚举屏幕、
也给不出显示器清单时**才使用——也就是连「选哪块屏」都无从谈起的情况。

第 ③ 路是当前的兜底：`getUserMedia({ video: { mandatory: { chromeMediaSource: 'desktop' } } })`
在 Electron 里至今可用，能直接抓到整个主显示器。

> **这条通道只在 Electron 里启用**（用 `navigator.userAgent` 判断）。
> 在普通浏览器里 `chromeMediaSource` 会被当作未知约束**忽略**，
> `getUserMedia` 会退化成**打开摄像头**——那会静默录到摄像头画面而不是屏幕，是很危险的降级。

**区域录制是真的裁剪**：先用整屏流，再用 canvas 按选区 `drawImage` 出新的画布流交给
`MediaRecorder`（见 `lib/compositor.js`），所以录出来的视频就是选区那一块，不是整屏。

### 帧率与「改窗口尺寸就卡顿」：中转画布

全屏 / 窗口录制**不直接**把采集流交给 `MediaRecorder`，而是先经过一块尺寸稳定的中转画布
（`createFrameRelay`，同在 `lib/compositor.js`）。区域录制走 `createRegionCompositor`，
它本来就是画布裁剪，规则一致。这一层解决两件事：

**① 编码器会被「帧尺寸变化」整体重建 —— 这是窗口录制卡顿的根因。**

Chromium 源码（已核对）：

```cpp
// third_party/blink/renderer/modules/mediarecorder/media_recorder_encoder_wrapper.cc
void MediaRecorderEncoderWrapper::EncodePendingTasks() {
  const gfx::Size& frame_size = task.frame->visible_rect().size();
  if (frame_size != options_.frame_size || encode_alpha_ != need_alpha_encode) {
    if (encoder_) Reconfigure(frame_size, need_alpha_encode);  // Flush + 整体重建
    else CreateAndInitialize(frame_size, need_alpha_encode, ...);
    return;                     // 本轮队列直接返回，剩下的帧下次再说
  }
  ...
}
```

而 VP9 编码器明确**拒绝**动态放大尺寸：

```cpp
// media/video/vpx_video_encoder.cc
//   "libvpx/VP9 doesn't support dynamically increasing frame dimensions"
```

被录窗口一改尺寸，采集帧的尺寸就跟着变 → 编码器 Flush + 重建 + 插关键帧。
拖窗口边缘时尺寸**每帧都在变**，编码器被反复拆建，所以卡得特别明显。

实测（`.tools/check-frame-relay.mjs` / `check-frame-relay-mp4.mjs`，源 60fps、
尺寸在两档间反复跳）：

| 场景 | 成品帧率 | 关键帧数 |
| --- | --- | --- |
| 直录（WebM / VP9） | 35.0 fps | 120 |
| **经中转画布** | **51.7 fps** | **3** |
| 直录（MP4 / H.264） | 28.3 fps | 209 |
| **经中转画布** | **49.3 fps** | **13** |

中转画布**只在源尺寸稳定 400ms 之后**才跟着改尺寸：拖拽过程中的每一帧都不会触发重建，
用户松手、尺寸定下来之后才重建一次。所以既没有重建风暴，窗口最大化后画面也照样跟着变清晰。

**② `MediaRecorder` 没有 fps 选项，帧率只能由「投帧节奏」决定。**

过去是 `canvas.captureStream(fps)`：那个 fps 只是「最多这么频繁地抓」，真正出多少帧取决于
源有没有新帧 —— 用户设的 60 从未落到编码节奏上，这正是「设置 60fps 感觉无效」。
现在改成 `captureStream(0)` + `track.requestFrame()`，由插件按目标帧率投帧。
实测设 30 → 成品 29.5fps，设 60 → 成品 50.8fps（`.tools/check-frame-relay.mjs`）。

投帧闸门用「下一个该投的时刻」**累加**，而不是「距上次够不够久」：定时器抖动会让后者把
一半的帧误判成「太早」而丢掉（实测目标 60fps 只投出约 31fps）。

**③ 一个必须防住的坑：录制期间窗口是收起来的，而「收起来」会让定时器被节流。**

直录时 `MediaRecorder` 消费的是浏览器进程产出的轨道，与页面是否可见无关；而中转层要靠
**渲染层**的 video 元素取像素，驱动用的是 `setInterval`。问题在于：

> 宿主**主窗体**带 `backgroundThrottling: false`（客户端源码已确认），隐藏后定时器照常跑；
> 但宿主开的**独立插件窗口没有这一行**（用户双击插件顶栏就能把插件分离成独立窗口）。

所以在独立窗口里录屏时，把界面最小化会让页面进入 hidden，Chromium 立刻按隐藏页节流。
实测（真实 Electron + 真实桌面采集，页面配置与独立插件窗口一致）：

| 条件 | 结果 |
| --- | --- |
| 空页面，`setInterval(33ms)`，最小化 3 秒 | 5 次（约 **1.7/s**） |
| 正在采集的页面，同上 | 13 次（约 4.3/s） |
| **中转画布投帧**，可见 → 最小化 4 秒 | 30.5/s → **1.3/s**（成品变幻灯片） |
| 同一条采集轨**直录** `MediaRecorder` | 23fps → 18.4fps（帧还在流！） |

最后两行是关键：**死的是定时器，不是帧**。所以 `compositor.js` 补了一条**推式驱动** ——
页面隐藏时改用 `MediaStreamTrackProcessor` 读采集帧，读到一帧就画一帧；它由媒体管线驱动，
不经过主线程定时器。实测同一条件下投帧 **23.0/s**。

两条驱动**并存**而不是二选一：定时器始终当底座（它是唯一能「源只有 30fps、却按设置里的
60fps 投帧」的驱动，靠重复投同一帧补节奏 —— 这正是设置 60fps 生效的机制），推式只在隐藏时
叠加。两者共用同一个目标帧率闸门，所以不会投出重复帧。隐藏前后实测：

| 场景 | 成品帧率 |
| --- | --- |
| 可见（对照） | 20.5 fps |
| **最小化后（隐藏界面）** | **21.3 fps**（比值 104%） |

> 中转层仍然保留「窗口收起后若停止出画就退回直录」的兜底：推式驱动在拿不到
> `MediaStreamTrackProcessor` 或采集轨的老环境里会静默失效，那时至少画面还在动，
> 绝不静默录出静止画面。验收见 `.tools/check-relay-when-hidden.mjs`。

### 区域选区在**真实桌面**上画，不是投射进插件窗口

宿主开放 `screen:capture` 后，区域模式走 `api.overlay.selectRegion()`：主进程在**所有显示器
之上**盖一层透明覆盖层，用户直接对着自己的屏幕拖出范围。这正是「在我的屏幕上选区域」，
而不是把画面缩进一个 751px 宽的插件窗口里选。

> **⚠ 副屏框选需要宿主带上这一条修复。**
> 宿主原先按「所有显示器并集」建**一个**覆盖层窗，而 Windows 会把超出单块屏的窗口
> **夹回主屏工作区**。本机实测（双屏 `1646×1029` + `1281×801`）：请求并集 `2927×1029`
> 只拿到 `1649×974`，**副屏上完全没有覆盖层**，在那儿框选不了 ——
> 用户看到的就是「只能框选主屏」。
>
> 修法是**一块屏一个窗**（每个窗正好落在该屏 `bounds` 上，不跨屏就不会被夹），
> 并让 `region-done` **按 IPC 发送者认领该屏原点**（原来只有一个全局原点，
> 逐屏之后副屏的框会被加上主屏原点、录出来整体偏移）。
>
> 这个缺陷**在单屏机器上完全不可见**，所以单屏自检测不出来；宿主已加
> `regionOverlaySmoke`（调真的 `selectScreenRegion()`，断言每块屏都被盖住 + 原点正确）。
> 详见 **[HOST-BUG-REGION-OVERLAY-SECONDARY-DISPLAY.md](./HOST-BUG-REGION-OVERLAY-SECONDARY-DISPLAY.md)**。

| | 桌面级框选（首选） | 窗口内选区（降级） |
| --- | --- | --- |
| 触发条件 | 宿主有 `api.overlay.selectRegion` | 宿主没有该接口 |
| 交互 | 真实桌面上拖；**一块屏一个覆盖层**，在本屏内框选 | 插件窗口内的整屏缩略图上拖 |
| 代码 | `components/RegionPick.vue` | `components/RegionOverlay.vue` |
| 成品 | 两者都是**真裁剪**，输出分辨率 = 选区大小 | 同左 |

坐标换算单独抽成 `src/lib/region.js`，因为这里是全流程最容易错的一环：

覆盖层回的是 **DIP 屏幕坐标**（全局虚拟桌面坐标，可能带负偏移、跨多屏），
而裁剪要的是**采集流像素**。两者之间必须先归到**某一块显示器**的局部坐标再乘该屏
自己的 `scaleFactor` —— 直接对全局坐标乘缩放，在混合 DPI 的多屏上会错位，
而且错得不明显，只有录出来才发现。相关断言见 `check-region-pick.mjs`（23 项）。

跨屏框选时取「重叠面积最大」的那块屏作为采集源（一路流只能来自一块屏），
框外的部分在裁剪时被夹掉。

## 录制期窗口生命周期（收起 → 保持 → 结束才解除）

开始录制时插件会**收起主窗口**，并且**不让会话重置把插件页卸掉**；结束录制才解除并恢复窗口。
这三件事必须成套，任何一步缺失都不会报错、只会静默出问题：

| 步骤 | 调用 | 漏掉的后果 |
| --- | --- | --- |
| 收起窗口 | `api.hideMainWindowKeepAlive(true)` | 插件窗口被录进画面、挡着用户操作 |
| 保持会话 | 同上（内部先 `holdSessionReset(true)` 再隐藏） | 窗口收起 **30 秒后**会话重置 → 插件页被卸载 → **录制静默中断** |
| 结束解除 | `api.holdSessionReset(false)` + `api.showMainWindow()` | 不释放 → 宿主从此不再重置该页面；不显示 → **窗口丢了** |

> **窗口丢了不是夸张**：宿主主窗口设了 `skipTaskbar: true`，收起后**任务栏里没有图标**，
> 用户无法自行找回。所以「收起」与「显示」必须在同一处配对，且有三条路径都要释放：
> 正常结束（`handleStop`）、插件退出（`onPluginOut` / `onBeforeUnmount`）。

### 顺序：先注册全局 F10，再收起窗口

窗口收起后，插件页的 `keydown` 监听就收不到按键了，**全局 F10 是用户结束录制的唯一手段**。
所以：

- 先 `registerShortcut('F10')`，成功才收起窗口；
- 注册失败（组合键被别的应用占着）→ **只收缩窗口不收起**，让界面上的「结束录制」按钮仍然可点。

否则会出现「窗口不见了、录制停不下来」。

> 顺带修掉一个真 bug：`bridge.js` 里 `const [fn] = pickMethod(...)` 只解构了**第一个**槽位，
> 而 `pickMethod` 返回的是 `[owner, fn]` —— 拿到的是 `api` 对象本身，`fn.call()` 抛错又被
> `catch` 吞掉，于是**当时那张能力矩阵显示「全局快捷键 可用」，实际永远注册不上**。
> 现在两处都改成双槽位解构，能力位也改成判断「真的是函数」而非「名字存在」。
> （那张矩阵面板后来按用户要求移除了，但这条教训仍然成立：能力探测必须验到
> 「拿到的是可调用的函数」，只看名字存在一定会误报。）

## 布局自检（右栏被挤出容器时用）

插件挂载 1.2s 后会自己做一次布局自检（`src/lib/diagnose.js`）：

- **没溢出**：控制台只留一行 `布局自检通过`，不打扰；
- **检测到配置栏越出可视区**：直接把**每一层的宽度 / 溢出量 / 计算样式**打进控制台。

随时想手动量一次，在客户端控制台执行：

```js
__screenRecorderLayout()
```

它会输出视口、判定结论、关键元素与**从插件根往上的整条祖先链**（含
`display` / `grid-template-columns` / `min-width` / `flex`），一眼看出是谁把宽度顶开的。

> **背景（如实记录）**：客户端反馈「左侧宽度没固定，右侧被挤出容器」。
> 从截图（1503×1118 物理 px，DPR 1.75）反推：左栏占 620 CSS px（应为 591），
> 面板右边缘 888 > 视口 859，**越界约 29px 被窗口右边缘切掉**。
> 但我在沙箱里用宿主的真实 DOM 结构 + 完整宿主 CSS（371KB）反复试
> **没能复现**，所以没有据此改样式去「修」一个我没验证过的成因 ——
> 只加了防御性的 `min-width: 0`，并把定位手段做成上面这个自检。
> `check-layout-width.mjs` 断言的是「我确实能验证的不变量」，不假装覆盖客户端成因。

## 样式必须带 `sr-` 前缀（血泪教训）

**插件跑在宿主页面里，和宿主共用同一个 CSS 命名空间。** 宿主自己的样式表有 2700+ 条规则，
里面就有 `.workspace` 这种通用名：

```css
/* 宿主样式表（app.asar 里真实存在） */
.app-shell.light .workspace { display: grid; grid-template-rows: 82px 1fr; }  /* 优先级 (0,3,0) */
```

插件原本用 `<div class="workspace">` 当工作区，于是被这条规则命中。宿主的选择器优先级
**(0,3,0)** 高于插件骨架的 `.sr-root .workspace` **(0,2,0)**，插件的 `display:flex` 直接被压掉，
工作区变成两行 grid —— **预览被压进 82px 的那一行、配置栏掉到下面**，就是客户端截图里的样子。

规则：

1. **插件自有的结构 class 一律加 `sr-` 前缀**（`sr-root` / `sr-workspace` / `sr-content`），
   图标与勾选框用 `ui-`。这些前缀在宿主样式表里**全部未被占用**，可以放心用。
2. **不要**用 `workspace` / `content` / `actions` / `stage` / `meta` 这类通用名当结构容器。
3. 新增结构 class 后跑一次 `node .tools/check-css-collisions.mjs`：
   它把插件产物里的 class 逐个拿去和宿主 app.asar 的真实样式表比对，
   凡是「宿主优先级 ≥ 插件且带布局属性」的都列出来。**当前基线是 0 冲突**，别让它涨回去。
4. 万一将来必须用一个已被占用的名字，就把骨架选择器写成 `.sr-root.sr-root .xxx`
   （重复类名抬优先级）或加 `!important`——但优先选择**改名**，别打优先级战。

## 需要宿主开放的能力

宿主开放 **`screen:capture`** 之后，窗口录制、系统声音、桌面级区域选区、录制期保持会话
全部可用；未开放时插件走降级路径，不留白屏也不假装。

| 能力 | 宿主开放 `screen:capture` 时 | 未开放时 |
| --- | --- | --- |
| 全屏录制 | 用宿主枚举的源 id，无需顺序假设 | 用显示器清单自造 `screen:<下标>:0`（见上节） |
| 窗口录制 | 列出真实窗口（标题 / 缩略图 / 图标） | 空状态，引导改用全屏 |
| 区域选区 | **在真实桌面上框选** | 插件窗口内选区 + 真实裁剪 |
| 扬声器 | 系统回环音频（Windows 可靠 / macOS 需授权 / Linux 不支持） | 勾了会如实提示取不到 |
| 录制期 | `holdSessionReset` 抑制会话重置，切走不会中断 | 主窗口收起 30s 后可能被卸载中断 |

完整的接口清单见 **[API-REQUIREMENTS.md](./API-REQUIREMENTS.md)**；
给宿主的可执行改动清单与代码见 **[HOST-API-TODO.md](./HOST-API-TODO.md)**（已按 Electron 43.4.1 核对）。

插件不会因为缺接口就报错或白屏：缺哪一项能力，就在**用到它的那个位置**就地说明
（比如宿主没有文件写入能力时，保存卡片会直接写「当前宿主没有开放文件写入能力」）。
早期版本把十几项接口汇总成一张「设置 → 宿主能力」矩阵，现已按用户要求移除 ——
那张表是开发期用来对接宿主的清单，普通用户看不懂接口名，也不该为「某个接口没开放」负责。
要排查某条能力有没有探到，直接看 `bridge.js` 里对应的 `hasXxx` / `canXxx` 布尔量。

## 权限说明

| 权限 | 用途 |
| --- | --- |
| `screen:capture` | 枚举屏幕窗口、按源取流（含系统声音）、桌面级区域选区、录制期保持会话 |
| `file:dialog` | 保存录像时弹出系统保存对话框、选自动保存目录（`api.showSaveDialog` / `showOpenDialog`） |
| `file:read` | 保存后用 `file.reveal` 在资源管理器中定位结果 |
| `file:write` | **自动保存落盘**（`file.write`）与写入前的会话授权（`file.grant`） |
| `clipboard:write` | 「复制路径」把保存位置复制到剪贴板 |

> **`file:write` 不能省。** 宿主的 `file.write` / `file.grant` 都在渲染层有权限门，
> 没声明时直接回 `not-granted` —— 而**这个失败在假宿主里看不出来**（除非假宿主
> 也照着权限门拦），只有真客户端才会拒。所以：
> · `check-manifest.mjs` 有一条双向断言，专门盯「用了 file.write/grant 就必须声明」；
> · 假宿主的 `file.write`/`file.grant` 也实现了权限门，且权限列表**从 `manifest.json` 读**，
>   两边不会漂。实测把 `file:write` 摘掉，`check-auto-save.mjs` 会从 16/16 掉到 7/16。

## 开发与构建

```bash
pnpm install
pnpm dev      # 持续构建
pnpm build    # 生成 dist
```

客户端调试与后台上传都选择构建后的 `dist` 目录（含 `manifest.json`、`index.js` 与 `icon.png`）。
Vue 由宿主通过 `window.Vue` 提供，构建产物不重复打包 Vue。

> 本机 `pnpm build` 若因 `ERR_PNPM_IGNORED_BUILDS`（esbuild 安装脚本）中断，
> 可直接用 `node node_modules/vite/bin/vite.js build` 绕过依赖检查。

### ⚠ 改了 `manifest.json`（尤其 permissions）必须让客户端重新加载

**这是本项目最容易踩的坑，而且完全不报错。**

宿主把调试插件的清单**快照**存在 `%APPDATA%\ToolZen\toolzen-data.json` 的 `devPlugins` 里，
运行时权限取的是这份快照，**不是**每次去读 `dist/manifest.json`。而 `readData()`
每次启动都从磁盘读 `devPlugins` 并 `applyDevPlugins()` —— 也就是说：

> **光重启客户端不会重读 manifest**，它读回的还是那份旧快照。

后果：新声明的权限（比如 `screen:capture`）不生效 → 相关接口**静默回空数组 / null / false**
→ 插件退化成降级路径（区域框选退回「插件窗口内」、窗口列表为空、扬声器取不到）。
现象是「代码明明改了，界面却没变」。

三种修复方式，任选其一：

| 方式 | 操作 |
| --- | --- |
| **界面**（推荐） | 客户端「开发者专区」里对本插件点一次**「重新加载」**（`registerDevPlugin` 会重读 manifest 并递增 revision） |
| **脚本** | `node .tools/sync-host-manifest.mjs --write`（只改这一条记录，自动备份，需重启客户端生效） |
| **核对** | `node .tools/check-host-manifest-sync.mjs` 一眼看出「磁盘真值」与「客户端生效值」是否一致 |

最后一条建议**每次改完 manifest 都跑一次**，它会直接把差异和后果列出来。

## 插件图标

`icon.png`（256×256，红色圆角方块 + 白色录像机 + 录制圆点）随包上传，
清单里写的是**包内相对路径** `"icon": "icon.png"`。

重新生成：`node .tools/make-icon.mjs icon.png 256`（纯 Node PNG 编码，无图形库依赖）。

## 本地自检

`.tools/` 里的工具不参与打包，也不会上传。

| 文件 | 作用 |
| --- | --- |
| `harness/index.html` | 用本机 Vue 渲染插件**真实产物**。档位：`?api=mock`（默认，能力齐全）、`?api=legacy`（旧客户端）、`?api=partial`（只有标准采集）、`?api=none`（无宿主 api）；`&nocapture=1` 连浏览器采集接口一起摘掉；`&dark=1` 深色；`&fresh=1` 清掉上次偏好 |
| `harness/mock-api.js` | 假宿主：用 canvas 合成一段**真实可播放**的屏幕流冒充宿主采集，所以浏览器里也能完整走通录制链路。**每次取流都返回新的 MediaStream**（复用会导致第二次取流拿到已 ended 的轨道，MediaRecorder 直接报错）。`exposeSources:false` 用来复刻**真实 ToolZen**（不开放 `getSources`）；`display.id` 用不透明大整数，与真实宿主一致 |
| `serve.mjs` | 极简静态服务（ESM 不能从 `file://` 加载）。`node .tools/serve.mjs . 4599` |
| `shot.mjs` | CDP 驱动无头 Chromium：跑 9 组场景、**54 项断言**、截 16 张图到 `shots/`。**注意**：它靠 `Page.navigate` 加载页面，受限沙箱下用不了，见下方「沙箱限制」 |
| `verify-video.mjs` | **端到端录像验证**：真的录一段、写到磁盘、再用 ffmpeg 读容器 + 让 Chromium 真解码（含 seek 到中段），证明产出的是可解码视频而不是空数据。**要先起 `serve.mjs`**（端口与 `HARNESS_PORT` 一致），再 `node .tools/verify-video.mjs 全屏\|窗口\|区域`。容器断言按实际格式走（MP4 时验 H.264，WebM 时验 matroska） |
| `check-webm.mjs` | `webm.js` 的单元测试（28 项）：手工构造 EBML 结构，把「未知/已知 Segment 大小」×「已有/没有 Duration」四种组合都覆盖到。MediaRecorder 只产出未知分支，所以已知分支必须靠它验证 |
| `check-defaults.mjs` | 默认状态核对（11 项）：全新进入时三种模式的初始选中/勾选是否与需求一致（声音默认关、操作默认全开、倒计时默认 3 秒、各模式选中的 Tab 正确） |
| `check-manifest.mjs` | 离线校验清单字段、权限白名单、图标是否随包打进 dist。**含各字段的长度上限**：`description` ≤ 500、`changelog[].notes` ≤ 500、`tags` ≤ 10 项且每项 ≤ 30、`features[].description` ≤ 100、`features[].cmds` ≤ 12 条且每条 ≤ 30 |
| `make-icon.mjs` | 生成插件图标 |
| `debug.mjs` | 交互调试：按场景 dump 内部状态与页面异常。`node .tools/debug.mjs region\|record\|all` |
| **`cdp.mjs`** | 极简 CDP 客户端（**已修好沙箱下的连接方式**，见下）：`launchChrome` / `connect`，带命令超时，避免静默挂死 |
| **`browser-harness.mjs`** | 自检底座：在 `about:blank` 上**注入** Vue 与插件产物（因为沙箱里不能导航），并修好单进程下 `video.play()` 不兑现的 Promise |
| **`check-skeleton.mjs`** | **骨架契约回归（21 项）**：对比「正常」与「scoped 失效」两种状态下 `.sr-root/.workspace/.content/.frame/.settings-panel` 的几何，守住客户端那个「预览被压成一条缝、配置栏掉到下面」的故障不再复发 |
| **`visual-check.mjs`** | **逐模式视觉验收（17 项）**：一进程一场景，真实渲染 + 截图到 `shots/v-*.png`，断言预览真的出画、配置栏在右侧、无溢出、深色生效 |
| **`check-region.mjs`** | **区域模式专项（10 项）**：断言「不出现右侧配置栏」、内容区铺满整宽、8 个白色控制点、尺寸标签实时、悬浮栏贴住选区底边，并用 PointerEvent **真的拖拽**右下角控制点验证尺寸变化 |
| **`check-recording-control.mjs`** | **置顶悬浮控制器（54 项）**：真的挂第二个插件实例冒充宿主开的置顶窗（`getWindowType()==='float'`），断言弹出时带了「排除自身采集 / 不抢焦点」、悬浮窗里只有控制条、状态真的同步过去、**在悬浮窗里点「结束」能停下主窗口的录制**、停录后置顶窗被关掉、宿主没开放时如实降级、无障碍两条分支、拖动三个信令、**scoped 失效时控制条不会变成一根隐形条**、**掐断转发后真的会改口「失联」**、**宿主真实的 grid + overflow:auto 容器里不被挤扁** |
| **`check-host-float-contract.mts`** | **跨仓库契约交叉验证（22 项）**：把宿主的 `pluginApi.ts` 与插件的 `bridge.js` **两份真代码**接起来跑，断言能力探测命中、每次调用都真的落到宿主方法上、消息双向可达、`getWindowType()` 读到 `float`、以及**未声明 `screen:capture` 时被权限门拦下** |
| **`check-float-window-e2e.mjs`** | **置顶窗端到端（6 项，真客户端）**：起真实 Electron 客户端 + 真插件 + 真数据文件，验「主窗口能开置顶窗 / 能推状态 / 能关掉 / 关闭后窗口真的消失」。**这一套的存在理由**：前两套都测不出宿主 `7057004` 那个缺陷（开不出来），因为它们的假宿主不校验插件身份，而宿主自己的烟测又手动塞了上下文 |
| **`check-record-start-order.mjs`** | **起录顺序（9 项）**：给 `hideMainWindowKeepAlive` 与 `MediaRecorder` 各打一层点，断言真实先后是「收起窗口 → ≥100ms → 起录」。**这一套的存在理由**：「封面是插件画面」这个缺陷在功能测试里完全看不出来（录制本身一切正常），只能验顺序 |
| **`check-cover-frame.mjs`** | **成品首帧（3 项）**：真录一段，停录后把 Blob 交给 `<video>` seek 到 0、画进 canvas 读像素，断言首帧不是黑帧/空帧，并把封面存成图片供人工核对 |
| **`check-host-collision.mjs`** | **宿主样式冲突回归（10 项）**：把宿主真实的 `.app-shell.light .workspace { display:grid }` 等规则**注入**页面，复刻客户端挂载环境，断言插件骨架依然成立。修复前这个脚本会 FAIL（正是客户端截图那个故障） |
| **`check-resume-preview.mjs`** | **「重新录制」预览回归（10 项）**：真跑一遍「开始录制 → 倒计时 → 录制中 → F10 结束 → 结果页 → 点重新录制」，断言预览 video **重新出画**且不再显示占位。修复前会 FAIL（`无 video` + `placeholder=true`，正是用户反馈的现象） |
| **`check-screen-picker.mjs`** | **单屏录制回归（27 项）**：在**真实 ToolZen 环境**（宿主无枚举能力）下断言选择器仍出现、默认选主屏、取流真的带上 `screen:0:0`；并点第二块屏验证确实换源为 `screen:1:0`（而不是继续录整屏）。另有产物静态校验 |
| **`check-screens.mjs`** | **屏幕目录单测（33 项，无需浏览器）**：DIP→物理像素换算、`screen:<下标>:0` 合成、主屏判定、按分辨率反查实际屏幕、顺序假设不成立时的映射纠正、分辨率歧义时保守不改 |
| **`check-css-collisions.mjs`** | **离线冲突扫描**：从宿主 `app.asar` 抽出真实样式表（2715 条规则），把插件产物里的 class 逐个比对「优先级 ≥ 插件且带布局属性」的规则。**基线 0 冲突** |
| **`check-unique-prefix.mjs`** | 确认插件自有的 `sr-` / `ui-` 前缀 class 在宿主样式表里没被占用 |
| `extract-css.mjs` / `list-classes.mjs` | 从 `dist/index.js` 抽出内联 CSS、列出各组件模板用到的 class。用来核对「非 scoped 兜底」有没有漏层 |

```bash
node .tools/serve.mjs . 4599          # 起服务（后台）
node .tools/check-webm.mjs            # WebM 时长修补单元测试
node .tools/check-screens.mjs         # 屏幕目录 / 采集源 id 映射单测
node .tools/check-manifest.mjs        # 清单校验
node .tools/check-defaults.mjs        # 三种模式的默认选中/勾选状态
node .tools/check-skeleton.mjs        # 骨架契约（scoped 失效时不散架）
node .tools/check-host-collision.mjs  # 注入宿主真实样式，验证不被盖掉
node .tools/check-css-collisions.mjs  # 离线扫描与宿主样式表的 class 冲突
node .tools/visual-check.mjs          # 逐模式渲染 + 截图
node .tools/check-region.mjs          # 区域模式形态与拖拽
node .tools/check-region-pick-e2e.mjs # 桌面框选 → 自动出面板 + 红框内预览
node .tools/check-window-preview.mjs  # 窗口模式：选中窗口后右侧实时预览
node .tools/check-resume-preview.mjs  # 录完 → 重新录制，预览要重新出画
node .tools/shot.mjs                  # 全场景（需能导航的环境）
# verify-video 要先起静态服务（ESM 不能从 file:// 加载），端口与 HARNESS_PORT 一致：
#   node .tools/serve.mjs . 10821
#   然后：$env:HARNESS_PORT='10821'; node .tools/verify-video.mjs 全屏|窗口|区域
```

### 受限沙箱下怎么跑自检（重要）

本机沙箱**曾经**禁止进程打开**命名管道**，而 Chromium 的浏览器/渲染进程之间正是靠
Mojo 命名管道通信。直接跑 `shot.mjs` 会**静默挂死**（没有任何报错，看起来像卡住）。
踩过的坑与解法：

| 现象 | 原因 | 解法 |
| --- | --- | --- |
| CDP 连上了，但 `Page.enable` / `Runtime.evaluate` 永远不返回 | 多进程 Mojo 需要命名管道，被沙箱拦掉 | Chromium 带 **`--single-process --no-zygote`**（`cdp.mjs` 曾写死） |
| 加了单进程后仍超时 | `Page.navigate` 到 `http://` 之后浏览器进程不再响应 page 级命令 | **不导航**：在 `about:blank` 上注入 Vue 与产物（`browser-harness.mjs` 的做法） |
| 插件永远停在「取流中」 | 单进程下 `video.play()` 返回的 Promise **永不 settle**，而 `attachStreamToVideo` 会 await 它（插件写法是对的） | 自检底座把 `play()` 包一层：照常解码，但立刻兑现 Promise。**只影响自检，不改插件** |
| CDP 偶发超时 | 假宿主的无限 rAF 绘制占满单进程主线程 | 用 `maxFrames` 限制绘制帧数（`mock-api.js` 支持）。**但画布不能一停到底**：同一条流会被取多次（预览 / 框选后换屏 / 开录），停笔后新取的流永远等不到一帧，`video.readyState` 一直是 0，表现为「有红框但预览空白」——会被误判成插件 bug。`mock-api.js` 因此按**活跃流引用计数**决定是否继续画 |
| **点 Tab 切模式后主线程永久卡死** | 单进程下「停旧流 + 取新流」这一步不可靠 | 一进程一场景、**直接以目标模式开局**（`visual-check.mjs` 的做法） |
| **只要枚举出 `kind:'screen'` 的源，渲染进程整体无响应** | 单进程无头下屏幕采集能力不可用；实测**截图也超时**（合成器一起卡住），说明不是 JS 死循环 | 改用**多进程**后此现象消失（见下一条）。屏幕相关验证仍以「产物静态校验 + 单测 + 无枚举路径」为主 |
| 脚本报「端口已被占用」 | 上次没退干净的 Chromium 还占着调试端口 | `launchChrome` 改为**自动挑一个能真正 bind 的端口**（只探 CDP 端点会误判被非 Chrome 进程占用的端口为空闲） |

#### 进程模式必须自适应（踩过的坑，值得单独记一笔）

`--single-process --no-zygote` 只是**为受限沙箱准备**的绕法。沙箱一旦放宽
（命名管道可用），这个开关反而会把渲染进程搞死：

> 实测：**多进程下插件挂载正常**；单进程下挂载后 `Runtime.evaluate` 与
> `Debugger.pause` **双双超时**。`Debugger.pause` 都发不进去，说明主线程
> 卡在 JS 之下的层面——但现象和「插件死循环」**一模一样**，极易误判成代码缺陷。
> 当时 5 个宿主档位（含 `api=none`）全部卡死，连改都没改过的
> `check-defaults.mjs` 也一起卡，正是这个开关在作祟。

所以 `launchChrome` 现在**自适应**：先试多进程，探测 page 级命令（attach 页面 +
求值 `1+1`）是否真的可用，不通再退回单进程。也可用环境变量强制：

```bash
$env:SR_SINGLE_PROCESS = '0'   # 强制多进程
$env:SR_SINGLE_PROCESS = '1'   # 强制单进程（受限沙箱）
```

**这些限制只影响本机自检环境，不是插件缺陷。** 真实 ToolZen 客户端是 Electron 多进程。

### 自动断言

| 套件 | 项数 | 需要浏览器 | 说明 |
| --- | :-: | :-: | --- |
| `check-webm.mjs` | 28 | 否 | WebM 时长修补单元测试 |
| `check-screens.mjs` | 36 | 否 | **屏幕目录 / 采集源 id 映射单测**（含顺序纠正、歧义保守、保护宿主一手 id） |
| `check-region-pick.mjs` | 23 | 否 | **区域选区坐标换算单测**（DIP→流像素、混合 DPI、负坐标屏、越界裁剪） |
| `check-audio.mjs` | 6 | 是 | **扬声器接线**（勾了真的取音轨；宿主不给时如实提示） |
| `check-recording-control.mjs` | 54 | 是 | **置顶悬浮控制器**（弹出 / 排除自身采集 / 状态同步 / 悬浮窗点结束 / 停录后关掉 / 降级 / 无障碍 / 拖动 / scoped 失效不散架 / 失联看门狗 / 宿主真实 DOM 链） |
| `check-host-float-contract.mts` | 22 | 否 | **跨仓库契约交叉验证**：宿主的 `pluginApi.ts` × 插件的 `bridge.js` 两份真代码对接（需 `tsx`） |
| `check-float-window-e2e.mjs` | 6 | 是（**真客户端**） | **置顶窗端到端**：起真实 Electron 客户端 + 真插件，验「主窗口能开 / 能推状态 / 能关掉，且关闭后窗口真的消失」 |
| `check-record-start-order.mjs` | 9 | 是 | **起录顺序**：给 hide 与 MediaRecorder 打点，验「收起窗口早于起录且隔 ≥100ms」（封面不脏的充分条件） |
| `check-cover-frame.mjs` | 3 | 是 | **成品首帧**：真录一段，把 Blob 解回首帧看它不是黑帧/空帧（封面不脏的直接证据） |
| `check-save-target.mjs` | 57 | 否 | **保存目标解析**：三平台视频目录（含 macOS 是 Movies）、降级链、路径拼接、绝对路径判定 |
| `check-auto-save.mjs` | 16 | 是 | **自动保存端到端**：真录一段验「落在视频目录/录屏下」「写盘前先授权」「无目录时如实提示」「授权失败不假装成功」 |
| `check-save-settings.mjs` | 15 | 是 | **设置页保存位置**：开关、目录来源文案、更改目录写进偏好、关掉后不自动写盘 |
| `check-auto-save-real.mjs` | 4 | 是（**真客户端**） | **真客户端验目录**：宿主给的 `videos` 确实等于 `%USERPROFILE%\Videos` 且磁盘上存在 |
| `check-save-path-contract.mts` | 16 | 否 | **跨仓库契约**：插件真实 `bridge.js` × 宿主真实 `pluginApi.ts`，验「插件认得出宿主的目录接口」并一路解析到落盘路径（含「宿主不给时才会显示未确定」的反证） |
| `check-mp4-format.mjs` | 11 | 是 | **MP4 格式**：容器是 ftyp（不是 WebM 头）、结果页与文件名都是 MP4、无音轨时也录得出来 |
| `check-mp4-codecs.mjs` | 10 | 是（需 ffprobe） | **真实编解码器**：把成品写到磁盘用 ffprobe 读 —— 必须是 h264 + **aac**（opus 就是「MP4 壳装 WebM 芯」，兼容性反而更差） |
| `check-frame-relay.mjs` | 11 | 是 | **中转画布（WebM/VP9）**：加载真实 `compositor.js`，用可变尺寸的源帧复现「改窗口尺寸」；验「关键帧不再暴涨」「成品帧率不塌」「设 30/60fps 真的落到成品上」「区域合成器仍按选区裁剪」 |
| `check-frame-relay-mp4.mjs` | 8 | 是 | **中转画布（MP4/H.264）**：同一件事在默认输出格式下再验一遍（Chromium 的重建逻辑与编解码器无关，但结论要有证据） |
| `check-relay-when-hidden.mjs` | 5 | 是 | **界面收起后中转层还投不投帧**：加载真实 `compositor.js`，真实桌面采集 + 真最小化窗口，验「隐藏后帧率不明显低于可见时」（修复前 1.3fps，现在与可见时持平） |
| `check-ui-locks.mjs` | 24 | 是 | **四处界面缺陷**：倒计时遮罩是否铺满整窗（几何 + 命中测试）、已激活 Tab 再点不重新取流、结果页禁用顶栏、窗口/区域模式也有倒计时且设置里能配 |
| `check-settings-shape.mjs` | 6 | 是 | **设置页形态**：只剩录制默认值 / 保存位置 / 快捷键三块，且**不再有宿主能力矩阵**（含「去掉之后页面没变形」的溢出断言），并存一张图供人工确认 |
| `check-self-window-hide.mjs` | 17 | 是 | **独立窗口模式下收起的是自己**：`windowType=detach` 时走 minimizePluginWindow 而非收主窗体，录完用 enterPluginWindow 恢复；并验主窗体那条路径没有回归 |
| `check-region-pick-e2e.mjs` | 19 | 是 | **桌面级框选端到端**（走覆盖层而非窗口内选区 + 降级路径） |
| `check-window-lifecycle.mjs` | 16 | 是 | **录制期窗口生命周期**（收起+保持会话；结束才解除并恢复窗口） |
| `check-layout-width.mjs` | 12 | 是 | **左栏不得把右栏挤出容器**（宿主真实容器 + 超长标题） |
| `check-host-manifest-sync.mjs` | 3 | 否 | **客户端缓存清单 vs 磁盘产物一致性**（防「改了不生效」） |
| `check-manifest.mjs` | 48 | 否 | 清单 / 权限 / 图标随包（含权限与实现一致性） |
| `check-css-collisions.mjs` | — | 否 | 与宿主样式表的 class 冲突扫描（基线 0） |
| `check-unique-prefix.mjs` | — | 否 | `sr-`/`ui-` 前缀未被宿主占用 |
| `check-defaults.mjs` | 14 | 是 | 三种模式默认选中与勾选 |
| `check-default-mode.mjs` | 7 | 是 | **默认模式固定为全屏**（切过模式/旧记录残留都回到全屏） |
| `check-skeleton.mjs` | 21 | 是 | **骨架契约**（scoped 失效回归） |
| `check-host-collision.mjs` | 10 | 是 | **宿主样式冲突回归**（客户端故障复刻） |
| `check-resume-preview.mjs` | 10 | 是 | **「重新录制」后预览恢复**（端到端录制链路） |
| `check-screen-picker.mjs` | 27 | 是 | **单屏录制**（无枚举环境下仍能选屏 + 真的换源） |
| `visual-check.mjs` | 17 | 是 | 逐模式渲染与截图 |
| `check-region.mjs` | 10 | 是 | 区域模式形态 + 拖拽 |
| `shot.mjs` | 78 | 是（**需能导航**） | 全场景 UI 交互 |
| `verify-video.mjs` | 35 | 是（**需能导航**） | 端到端录像解码校验 |

浏览器可稳定跑通 **152 项**：默认 14 + 骨架 21 + 宿主冲突 10 + 重新录制 10
+ 屏幕选择 27 + 桌面框选 19 + 音频 6 + 视觉 17 + 区域 10 + 界面锁定 24 + 独立窗口收起 17
+ 设置页形态 6；
离线 **138 项**（webm 28 + 屏幕目录 36 + 区域坐标 23 + 清单 48 + 清单同步 3）与两项离线扫描。
另有 **5 项**「隐藏后中转层还投不投帧」的验收需要真实 Electron（`.tools/check-relay-when-hidden.mjs`）。
`shot.mjs` / `verify-video.mjs` 依赖 `Page.navigate`，需在非受限环境执行。

浏览器可执行文件默认使用 `%LOCALAPPDATA%\ms-playwright\chromium-1228\chrome-win64\chrome.exe`，
换机器时用 `CHROME_PATH` 覆盖。

### 断言覆盖的场景

1. **宽窗全屏模式**：三个 Tab、默认选中、**选中 Tab 有高亮底色且为粗体**（计算样式 + **亮度差**双重断言，防止「白底胶囊配白底栏」这种看不出来的高亮）、倒计时 7 档、默认勾选三项操作、**三种模式都可见 F10 提示**、预览真的出画、无溢出
2. **窗口模式**：窗口列表非空、**也有倒计时**（三种模式都有）、操作录制只剩 1 项、默认选中首项、选中行有红色录像机、点击可切换
3. **区域模式**：**不出现右侧配置栏**、内容区铺满整宽、8 个控制点（**四角 + 四边中点，且都是白色**）、**像素尺寸显示在选框顶部**、悬浮栏贴住选区底边且含声音/操作/开始录制、拖拽真的改变尺寸
4. **设置页**：录制默认值 / 保存位置 / 快捷键三个板块，且**不再有宿主能力矩阵**（防止它被重新加回来）
5. **完整录制链路**：倒计时 → 录制中（收缩成悬浮条、计时在走）→ 结束 → 结果页（可播放、时长容量）→ 保存（**真的产出了非空文件数据**）
6. **快捷键**：倒计时中按 **Esc 取消**、按 **F10 取消**、**录制中按 F10 结束录制**
7. **配置同步**：全屏改的配置切到区域模式后带过去、在区域悬浮栏改的配置切回全屏仍保持、窗口模式保留声音设置但不出现「点击」
8. **降级**：旧客户端不崩溃、窗口模式给空状态说明；`nocapture` 时如实提示并禁用开始按钮；无 `api` 时仍渲染
9. **窄窗 751×517**：模式胶囊不换行、三个模式都无横向溢出、预览区仍有可用高度
10. **深色模式**：主题变量生效
11. **骨架不塌**（`check-skeleton.mjs`）：scoped 样式整体失效时，配置栏仍在预览右侧、预览不被压扁、图标不退回 300×150、文档不溢出
12. **宿主样式不越界**（`check-host-collision.mjs`）：把宿主真实的 `.workspace { display:grid }` 规则注入后，插件仍保持横向并排；且插件子树内不再出现任何通用名 `.workspace`
13. **录制完能接着录**（`check-resume-preview.mjs`）：走完「开始录制 → 倒计时 → 录制中 → F10 结束 → 结果页 → 重新录制」，断言预览重新出画、不残留占位态
14. **全屏录的是单块屏幕**（`check-screen-picker.mjs`）：在**真实 ToolZen 环境**（宿主无枚举能力）下断言选择器仍出现、默认选主屏、取流带上 `screen:0:0`；点第二块屏后确实换源为 `screen:1:0`（而不是继续录整屏）。合成与纠正逻辑另有 `check-screens.mjs` 的 33 项单测

**窄窗是硬性验收项**：真实客户端窗口约 751×517 CSS px，
按住「模式胶囊不换行、右侧一组整体换行、根节点无横向/纵向溢出」三条底线检查。

### 设计稿分析工具（`.refs/`）

`.refs/` 放的是三张需求参考图（`ref1/2/3.png`）和一组纯 Node 的截图分析脚本，
用来把设计稿的像素尺寸核对准确，而不是靠目测。它们**不参与打包**。

| 文件 | 作用 |
| --- | --- |
| `crop.mjs` | 裁剪 + 放大指定区域，用于看清细节。`node .refs/crop.mjs ref1.png x y w h 缩放 输出` |
| `grid.mjs` | 叠加坐标网格（每 50px 细线 / 每 100px 洋红主线），用于读元素坐标 |
| `analyze.mjs` | 逐行/逐列统计像素，定位面板边界与分隔线 |
| `bbox.mjs` | 找指定颜色的包围盒（红框、红色按钮、橙色块） |
| `components.mjs` | 对强调色做连通域分析，列出所有选中控件的精确位置与尺寸 |
| `clusters.mjs` | 强调色按行聚类，定位倒计时胶囊、勾选框的行位置与颜色 |
| `measure.mjs` | 量某个颜色的包围盒，用于核对控件尺寸 |
| `electron-screen-capture-research.md` | Electron 屏幕采集能力的逐条调研（对照官方文档、源码与测试） |

由此量出的关键数值（已落到实现里）：

| 元素 | 参考图实测 |
| --- | --- |
| 选中 Tab 白底 | 高约 43 CSS px（86 物理 px @2×） |
| 倒计时选中胶囊 | 约 80×27 物理 px，填充色 `#e58f54`，白字 |
| 勾选框 | 约 13×13 物理 px，圆角小方块 |
| 开始录制按钮 | 210×63 物理 px（约 105×32 CSS px），填充色 `#e53935` |
| 左上预览红框 | 574×362 物理 px，`#e53935` |
| 窗口列表选中行 | 行高约 46 物理 px，行尾红色录像机图标 |

### 端到端录像验证

`shot.mjs` 断言的是「界面状态对不对」，`verify-video.mjs` 断言的是「录出来的东西能不能播」：

- 真的走完倒计时 → 录制 → 结束 → 结果页；
- 把结果页的 blob 取回来写到 `.tools/recordings/`；
- 用 ffmpeg 读容器与流信息（WebM / VP9 / 分辨率）；
- 把文件塞回 `<video>` 让 **Chromium 自己的解码器**解，读出真实时长并 seek 到中段。

实测结果（三种模式各录一段，**均为 MP4 / H.264**）：

| 场景 | 分辨率 | 时长 | 结论 |
| --- | --- | --- | --- |
| 全屏录制 | 1280×800（整屏） | 6.28s | 可解码、可 seek |
| 窗口录制 | 1280×800（选中窗口的源） | 7.83s | 可解码、可 seek |
| 区域录制 | **640×400（等于选区）** | 9.27s | 可解码、可 seek |

区域那条尤其关键：**640×400 正好等于选区尺寸**，证明裁剪是真的生效了，不是把整屏录下来。
窗口模式则额外验证了「选中第三个窗口 → 录的是那个源」以及「点开始立即录制、没有倒计时」。

> 顺带修掉一个真实缺陷：MediaRecorder 产出的 WebM **头部没有 Duration**（直播式封装），
> 播放器会认为时长是 `Infinity`，进度条拖不动、也显示不出总长。
> （MP4 没有这个问题 —— 它是结构化容器，实测时长有限且可 seek，所以补丁只在 WebM 分支跑。）
> 插件现在在结束录制时按 EBML 结构把真实时长补写回 `Info`（`src/lib/webm.js`），
> 所以上表里的时长是有效值而不是 `Infinity`。

## 开发中修掉的真实缺陷

自检不只是「跑通就算」，下面这些是过程中真的抓出来并修掉的：

| 缺陷 | 后果 | 修法 |
| --- | --- | --- |
| 旧式桌面采集在普通浏览器里会退化成**摄像头** | 静默录到摄像头画面而不是屏幕，用户完全不知情 | 用 `navigator.userAgent` 判断 Electron，旧式通道只在 Electron 启用 |
| `await session ? session.stop() : null` 优先级错误 | 解析成 `(await session) ? ...`，`payload` 是未 await 的 Promise，结果永远是「没有数据」 | 加括号：`session ? await session.stop() : null` |
| MediaRecorder 的 WebM **头部没有 Duration** | 播放器认为时长是 `Infinity`，进度条拖不动、显示不出总长 | 按 EBML 结构把真实时长补写回 `Info`（`src/lib/webm.js`） |
| 删旧 Duration 时漏算它的 **ID 字节** | 留下「有 ID 没有大小」的残缺元素，整个 Info 解析坏掉 | 范围改从元素起点算起；该分支 MediaRecorder 跑不到，靠单元测试兜住 |
| 界面写「按 Esc 或 F10 取消」但 **Esc 根本没绑** | 文案骗人，用户按 Esc 没反应 | 把窗口内 `keydown` 改成**常驻监听**（原先只在开始录制时才装），补上 Esc 分支 |
| 顶部栏底色与选中 Tab **同为白色** | 「高亮底色」完全看不出来（截图对比才发现） | 栏底色改为 `--sr-header: #f4f4f4`，并加**亮度差**断言防止回归 |
| 假宿主复用同一条 MediaStream | 第二次取流拿到已 ended 的轨道，MediaRecorder 直接报错 | 每次取流都返回新的流（真实宿主也是这个行为） |
| 选区在源尺寸到位前初始化 | 尺寸显示成 `2 x 1`，裁剪全错 | 监听源尺寸变化，拿到真实尺寸后重新量并重置选区 |
| **骨架只写在 scoped 块里**（客户端截图暴露） | 插件样式一旦没命中 `[data-v-*]`，骨架整体退化成 `display:block`：配置栏掉到预览**下面**、预览被挤成一条红边、文档高度从 559px 涨到 **1417px**、`<svg>` 图标退回 300×150 把行撑到 483px | 把骨架抽成**非 scoped 的「骨架契约」块并覆盖到每一层**（`.sr-workspace/.sr-content/.preview/.frame/.settings-panel/.capture-video/.ui-icon` 等），再加 `check-skeleton.mjs` 做回归 |
| **插件结构 class 与宿主样式表同名**（客户端第二次截图暴露，**真凶**） | 宿主样式表里有 `.app-shell.light .workspace { display:grid; grid-template-rows:82px 1fr }`，优先级 **(0,3,0)** 压过插件骨架的 `(0,2,0)`。插件那个 `<div class="workspace">` 被宿主规则命中，整块变成两行 grid：预览被压进 82px 那行、配置栏掉到下面——与截图完全一致 | 插件自有结构一律改用 **`sr-` 前缀**（`workspace → sr-workspace`、`content → sr-content`），与宿主命名空间彻底隔开；并加 `check-css-collisions.mjs` 拿宿主真实样式表做**离线冲突扫描**（当前 2715 条宿主规则、**0 冲突**） |
| **区域模式重复出一套右侧配置栏** | 悬浮栏与右侧栏放同样的勾选项：既冗余，又把选区挤到 482px（本该 751px），与参考图的「轻量悬浮栏」不符 | 区域模式不再渲染 `SettingsPanel`，配置项只保留在悬浮栏（画质这类不需要边看边调的项留在设置里） |
| **点「重新录制」后预览不再出画**（用户反馈） | 结束录制时 `stopCapture()` 会 `releasePreviewStream()` 释放采集流；`handleDiscard()` 只把 stage 切回 idle，没重新取流 → 预览区只剩「整个屏幕」占位，看起来像预览坏了。同样的漏取流还存在于「录制没产生数据」和「无法开始录制」两条失败路径 | 抽出 `restorePreview()`，三条回 idle 的路径统一重新取流；并注意 `ensurePreviewStream()` 内部会 `clearNotice()`，所以必须**先取流再提示** |
| **流在挂载时已有值，video 拿不到画面** | `ScreenPreview` / `RegionOverlay` 只 watch `props.stream`，而 `immediate` 那次回调发生在挂载**之前**（`videoRef` 还是 null 就 return）。若组件重建时流已有值，回调不再触发，video 永远没有 `srcObject` | 把 `videoRef` 一并放进 watch 依赖（`watch([() => props.stream, videoRef], …)`），元素一出现就补挂 |
| **「全屏录制」录的是所有屏幕**（用户反馈） | 全屏模式不传 `sourceId`，于是走旧式桌面约束的**整屏兜底**：多显示器被拼成一张超宽画面，录的不是某一块屏幕 | 全屏模式改为**必须带上选中屏幕的 `sourceId`**（与窗口模式同一条路径）；新增 `ScreenPicker.vue`，多屏时列出各屏幕供选择、单屏时隐藏；切换屏幕会重新取流 |
| **宿主不开放枚举时，选择器干脆不出现**（用户反馈「还是录所有屏幕」） | 插件把「能选屏幕」等同于「宿主能枚举屏幕源」，而 ToolZen **没有** `desktopCapturer.getSources`。于是判定不能选 → 不带 sourceId → 又退回整屏兜底。**第一次修复没解决真问题**，因为宿主的真实能力与假设不符 | 改用宿主**确实有**的显示器清单（`getAllDisplays`），由插件自造 `screen:<下标>:0` 作为采集源 id（Chromium 的 `DesktopMediaID` 格式，旧式 `getUserMedia` 认）。`canPickScreen` 随之改为「有显示器清单 + 能按 id 采集」；新增 `src/lib/screens.js` 与 33 项单测 |
| **自造 sourceId 依赖「顺序假设」** | `getAllDisplays()` 走 `EnumDisplayMonitors`，采集侧走 `EnumDisplayDevices`，两者顺序**不是规范保证**。若不一致，用户选屏幕 2 会录到屏幕 1，且**毫无报错** | 取到画面后按**实际分辨率**反查是哪块屏（`matchScreenBySize`）：唯一匹配且与选择不符时交换 sourceId 并重取一次；分辨率歧义（两块同型号屏）时**宁可不改**，避免乱动用户看到的标签 |
| **自检底座单进程开关导致渲染进程假死** | `--single-process --no-zygote` 只是为「受限沙箱禁止命名管道」准备的绕法。沙箱放宽后它反而把渲染器搞死：挂载插件后 `Runtime.evaluate` 与 `Debugger.pause` 双双超时，现象与「插件死循环」完全一样。当时 5 个宿主档位（含 `api=none`）全卡，连未改动的 `check-defaults.mjs` 也一起卡 | `launchChrome` 改为**自适应**：先试多进程，探测 page 级命令（attach + 求值 `1+1`）可用就用它，不通再退回单进程；另加 `SR_SINGLE_PROCESS=0/1` 强制覆盖 |
| **假宿主的 `display.id` 用枚举下标冒充** | 真实 Windows 上 `display.id` 是 `DeviceID`/`DeviceKey` 的哈希（不透明大整数），与「第几块屏」无关。用下标冒充会让「拿 display.id 当映射键」这类缺陷在自检里蒙混过关 | mock 改用不透明大整数 id（`DISPLAY_IDS`），并在单测里补一条「display.id 是哈希时仍按下标作键」的断言 |
| **设置 60fps 无效**（用户反馈） | `MediaRecorder` 没有 fps 选项，帧率完全由「投帧节奏」决定。过去只把 fps 传给 `canvas.captureStream(fps)`，那只是「最多这么频繁地抓」，真正出多少帧取决于源有没有新帧 —— 用户设的 60 从未落到编码节奏上 | 改成 `captureStream(0)` + `track.requestFrame()`，由插件按目标帧率投帧。实测设 30 → 29.5fps、设 60 → 50.8fps。投帧闸门用「下一个该投的时刻」**累加**而不是「距上次够不够久」，否则定时器抖动会把一半的帧误判成「太早」而丢掉（实测目标 60 只投出约 31fps） |
| **窗口录制时目标窗口一改尺寸就卡顿**（用户反馈） | Chromium 的 `MediaRecorderEncoderWrapper::EncodePendingTasks()` 一旦发现帧尺寸与当前编码器不一致，就 `Reconfigure()` —— Flush 并**整体重建编码器**、插一个关键帧；而 `vpx_video_encoder.cc` 明确拒绝动态放大尺寸。被录窗口一改尺寸，采集帧尺寸跟着变，编码器就被反复拆建；拖窗口边缘时尺寸每帧都在变，所以卡得特别明显。实测直录（源 60fps、尺寸反复跳）：WebM 成品 35fps/关键帧 120 个，MP4 成品 28.3fps/关键帧 209 个 | 全屏/窗口录制先经一块**尺寸稳定**的中转画布（`createFrameRelay`），且只在源尺寸稳定 400ms 后才跟着改尺寸 —— 拖拽过程不触发重建。实测修复后 WebM 51.7fps/关键帧 3 个、MP4 49.3fps/关键帧 13 个 |
| **自检底座里「降频 rAF」其实没降频** | 两个分支都**立刻** `callback(time)`，等于没降频：假宿主的无限 rAF 照旧全速跑，主线程被占满，所有自检在 `Runtime.evaluate` 上超时，现象与「插件死循环」一样 | 改为用 `setTimeout` 把不足间隔的帧**推迟**执行（只推迟、不丢帧），并补 `cancelAnimationFrame`；另加 `SR_HARNESS_TRACE=1` 打点，失败时能看出卡在哪一步 |
| **fMP4 解析器读错 `tfhd` 偏移** | `tfhd` 的可选字段从 `track_ID` **之后**开始（`bodyStart + 8`），只加 4 会把 `track_ID` 当成第一个可选字段，后面全错位；再漏掉 `default-sample-flags-present(0x20)` 时 flags 停在 0，而 0 表示「同步样本」= 关键帧，于是**每一帧都被算成关键帧**，直录与中转都显示「全关键帧」，看着像灾难其实只是解析器读错了位置 | 偏移改为 `bodyStart + 8`，并按规范顺序逐个跳过可选字段。这类「测量工具自己有 bug」最容易把结论带偏，所以统计器单独放在 `.tools/lib/` 且注释写清每个坑 |
| **`changelog[].notes` 超长而自检不查**（用户指出） | 该字段有 **500 字符上限**，而 `check-manifest.mjs` 只查了 `description` ≤ 500、条数 ≤ 30、首条版本一致，**没查 notes 长度**。于是 1.9.0 写到 1078 字符、1.8.0 写到 652 字符都没被拦住 —— 而我每轮都拿「自检全绿」当作清单没问题的依据 | 补上逐条断言（现在共 64 项），再把超限的两条压到 500 以内（1.9.0 → 435、1.8.0 → 407，都留出余量）。**教训**：字段有外部约束时必须变成断言，否则约束只存在于记忆里；另外别贴着上限写（499 那次只差 1 字符，宿主若用 `< 500` 就会失败） |
| **倒计时遮罩只盖住内容区**（用户反馈） | 遮罩挂在 `.sr-content` 里，配 `position:absolute; inset:0`，于是只盖住左边预览那块；顶部模式 Tab 栏与右侧配置栏都露在外面还能点 —— 倒计时期间用户能切模式、改配置，而录制已经在准备了 | 遮罩上移到 `.sr-root` 直接子元素（`.sr-root` 加 `position:relative` 作定位基准），铺满整个插件窗口；z-index 提到 20 压住顶栏与配置栏。实测遮罩与根节点同尺寸、原点都在 (0,0)，命中测试确认顶栏与配置栏都被盖住 |
| **点已激活的 Tab 会重新加载**（用户反馈） | `AppHeader` 的 Tab 无条件 `emit('update:mode')`，于是点当前 Tab 也会走一遍 `handleModeChange` —— 它内部先 `releasePreviewStream()` 再 `ensurePreviewStream()`，画面黑一下重新取流，用户看到的就是「重新加载」 | 已激活且设置页没开时**不发事件**（实测取流次数 1 → 1）。设置页开着时例外：那时点当前 Tab 的语义是「返回工作区」，必须照样发 |
| **结果页上 Tab 还能点**（用户反馈） | 结果面板由 `stage` 决定，切模式**换不掉它** —— 用户点 Tab 后看到「Tab 高亮了、界面还是结果页」这种自相矛盾的状态 | `AppHeader` 新增 `disabled`，结果页上 Tab 与设置都禁用并加 `is-locked` 样式（降不透明度、去掉 hover 反馈，让用户看得出点不动）；`handleModeChange` 再挡一道 `stage !== 'idle'`，保证任何路径进来都不会出现矛盾状态 |
| **窗口/区域模式没有倒计时**（用户反馈） | `modeHasCountdown()` 只对全屏返回 true，窗口与区域模式连设置里的倒计时分组都不显示 —— 而这两个模式恰恰更需要「切到目标窗口 / 把鼠标移到起始位置」的准备时间 | 三种模式都返回 true，设置面板在三种模式下都提供倒计时分组 |
| **窗口/区域模式开始录制时界面不收起来**（用户反馈，附截图） | 截图里那个窗口有 win 风格 − □ × 与标题「屏幕录制」，是宿主把插件页放进**独立窗口**的样子（用户双击插件顶栏即分离，`getWindowType() === 'detach'`）。而插件只调 `hideMainWindowKeepAlive()` —— 它按定义只收**主窗体**，独立窗口是另一个 `BrowserWindow`，于是插件界面纹丝不动地留在屏幕上，用户看到的就是「开始录制后冒出一个带标题栏的空白窗口」，底部一行「录像控制器已浮在桌面最上层…」（那正是 `floating-note`） | 新增 `bridge.hideSelfWindow()`：按 `getWindowType()` 分派 —— 独立窗口用 `minimizePluginWindow()` 收起，主窗体仍走 `hideMainWindowKeepAlive()`；恢复时独立窗口走 `enterPluginWindow({pluginCode})`（宿主内部 `restore() + show()`，这是唯一能程序化还原被最小化独立窗口的通路）。`sessionHidden` 的判据也从「宿主看起来有这个能力」改成「**真的收起了某个窗口**」—— 独立窗口模式下 `minimizeWindow` 照样存在（它收的是主窗体），拿能力当判据会误判。验收见 `.tools/check-self-window-hide.mjs`（detach 17 项 + 主窗体不回归） |
| **收起界面后中转层掉成幻灯片**（修上一条时量出来的） | 宿主**独立插件窗口**的 `webPreferences` 里没有 `backgroundThrottling: false`（主窗体有）。最小化后页面变 hidden，Chromium 按隐藏页节流：`setInterval(33ms)` 从 30/s 掉到约 **1.7/s**，中转画布跟着从 30.5/s 掉到 **1.3/s**。也就是说「隐藏界面」和「保住帧率」原先不可兼得 | 量出**死的是定时器、不是帧**（同条件下直录 MediaRecorder 仍有 18.4fps），于是补一条**推式驱动**：隐藏时用 `MediaStreamTrackProcessor` 逐帧驱动（媒体管线不受节流，实测 23.0/s），与定时器共用同一个目标帧率闸门所以不会投重复帧。实测隐藏前后 20.5fps → 21.3fps。验收见 `.tools/check-relay-when-hidden.mjs` |
| **独立窗口里「窗口录制」根本收不起来**（同一条链上） | 即使修了分派，独立窗口模式下 `hideMainWindowKeepAlive` 收的仍是主窗体（那时主窗体可能压根没显示），于是既没收起该收的、又误以为已收起 | `hideSelfWindow` 显式判 `windowType() === 'detach'` 走 `minimizePluginWindow`；恢复侧用 `getPluginInfo().code` 定位窗口。`hiddenWindowKind` 记住收的是哪一类，避免「收 A 恢复 B」 |

## 已知边界

- **桌面级框选需要宿主开放 `api.overlay.selectRegion`**；没有时退回「插件窗口内选区 +
  真实裁剪」，功能完整、只是交互不同，界面会如实说明。
- **跨屏框选只录一块屏**：一路采集流只能来自一块显示器，所以取「重叠面积最大」的那块，
  框到别的屏上的部分会在裁剪时被夹掉（`clamped` 标记）。
- **屏幕选择**依赖宿主给出显示器清单（`getAllDisplays`）。宿主连这个都没有时，
  插件无法确定任何采集源 id，只能退回整屏并在界面上如实说明。
- **自造的 `screen:<下标>:0` 依赖「显示器顺序 == 采集设备顺序」这一假设**。
  插件会按实际分辨率自动核对与纠正；但两块同型号显示器分辨率相同时无法区分，
  此时不做纠正（保守优先）。宿主开放 `screen:capture` 后改用宿主枚举的一手 id，不再有此假设。
- **系统声音**：Windows 可靠；macOS 需 14.2+ 且宿主 Info.plist 带
  `NSAudioCaptureUsageDescription`，缺了会**静默**给一条没有数据的音轨；Linux 不支持。
  取不到时插件会用 toast 如实提示（录制中 notice 不渲染，只写 notice 等于没提示）。
- **窗口录制**依赖宿主开放窗口枚举，未开放时该模式显示空状态并引导改用全屏录制
  （右侧预览区会如实写「无法预览窗口」，不假装能选）。
- **窗口预览的是宿主给的采集流**，不是窗口的「最新画面」——被最小化的窗口通常没有新帧，
  预览会停在最后一帧（真实录制行为一致）。
- **窗口尺寸变化后的画面延迟最多 400ms**：中转画布刻意等源尺寸稳定 400ms 才跟着改，
  这样拖拽过程中不会触发编码器重建。拖拽中间那一小段画面是缩放的，松手后自动变清晰。
- **帧率上限受机器与源限制**：设置 60fps 是「目标」，实测稳定在 50fps 上下
  （编码与合成都要时间）。设 30fps 时能精确到 29.5fps。
- **中转层是「尽量用」而非「必须用」**：拿不到源尺寸、或窗口收起后它停止出画时，
  会自动退回直录并在控制台说明 —— 那种情况下帧率可能不准、改窗口尺寸可能卡顿，
  但画面一定是动的（绝不静默录出静止画面）。
- **推式驱动（隐藏页保帧率）需要 `MediaStreamTrackProcessor`**。Chromium 系客户端都有；
  若某个环境没有它，隐藏界面后中转层仍会退回定时器（约 1.3fps）—— 那时插件会照常录制，
  只是隐藏期间帧率偏低。这条不会静默出静止画面，但也不该被当成「已经保住了帧率」。
- **独立窗口（分离形态）里录制时，界面是靠「最小化」收起来的**。宿主只开放了
  `plugin-window:minimize`，没有「隐藏但不进任务栏」的接口，所以那个窗口会留在任务栏里；
  录完由插件用 `enterPluginWindow` 自动还原。主窗体形态下则是真正的隐藏
  （`skipTaskbar: true`，任务栏里看不到，所以恢复必须由插件完成）。
- **系统声音**在 Linux 上 Electron 不支持；macOS 需要 14.2+ 且宿主 Info.plist 带
  `NSAudioCaptureUsageDescription`，且失败时**没有任何报错**（只会给一条没有数据的音轨）。
- **F10** 是裸功能键，而官方全局快捷键要求至少带一个修饰键，所以全局注册大概率失败；
  插件因此分两层：**窗口内 `keydown` 常驻监听**（插件窗口聚焦时 F10 一定有效，
  倒计时中还能用 Esc 取消），以及**录制期间才注册的全局 F10**（用户切到别的应用也能结束）。
  两层都在，所以「按 F10 结束录制」的提示在任何模式下都成立。
- **录制中**主窗口若被收起，插件页会在会话重置（默认 30 秒）后卸载，录制随之中断。
