---
title: Xfce 终端美化：JetBrains Mono + Tokyo Night
date: 2026-12-27
tags:
  - Linux
  - DevEnv
  - Terminal
  - 字体
---

# Xfce 终端美化：JetBrains Mono + Tokyo Night

> 一次“美化终端”的请求，最后变成了四层配置的同步：**字体文件 → 系统默认等宽字体 → xfce4-terminal → DSH / VS Code 的独立终端**。
>
> 本文基于 2026-12-27 的一次真实会话整理，保留关键命令、踩坑和验证方法。

## 会话复盘：三次追问，四个层次

这次会话的起点很普通：

> 美化下本机器终端的字体和样式

第一轮完成后，用户又追问：

> dsh 或者 vscode 中的终端呢

> 默认的字体不好看，是系统的事情嘛

这三句话看似都在说“终端字体”，实际上分别指向不同的配置层：

| 追问 | 表面问题 | 真正要改的地方 |
|:---|:---|:---|
| 美化终端 | 字体、配色、窗口样式 | xfce4-terminal 的字体、xfconf、GTK CSS |
| DSH / VS Code 呢 | 不同终端里看起来不一致 | DSH 的 `ui-theme`、VS Code 的 `settings.json` |
| 默认字体不好看 | 系统默认字体 | fontconfig 的 `monospace` 别名 + XFCE 的等宽字体设置 |

配置关系可以画成这样：

```mermaid
flowchart LR
  FONT["JetBrainsMono Nerd Font Mono"] --> FC["fontconfig<br/>monospace 别名"]
  FC --> XSET["XFCE 系统等宽字体"]
  FC --> XFCE["xfce4-terminal"]
  FC --> DSH["DSH ui-theme"]
  FC --> CODE["VS Code 编辑器 / 集成终端"]
  CJK["Noto Sans Mono CJK SC"] -. 中文回退 .-> XFCE
  CJK -. 中文回退 .-> DSH
  CJK -. 中文回退 .-> CODE
```

**核心结论：终端美化不是“改一个字体”，而是让每一层配置都指向同一套字体和配色。**

## 环境

| 项目 | 值 |
|:---|:---|
| 系统 | Debian GNU/Linux 13 (Trixie), x86_64 |
| 桌面 | Xfce 4.20, X11 |
| 终端 | xfce4-terminal 1.1.4（Xfce 4.20） |
| 终端组件 | libvte-2.91-0 0.80.1 |
| 主字体 | JetBrainsMono Nerd Font Mono |
| 中文回退 | Noto Sans Mono CJK SC |

## 一、安装字体：JetBrains Mono 的 Nerd Font 版本

选择 **JetBrainsMono Nerd Font Mono** 的原因：

- 字形清晰、字母辨识度高，适合长时间写代码；
- Nerd Font 版本自带终端图标，Starship、ls 图标、文件管理器等都能直接显示；
- `Mono` 变体的图标保持单格宽度，不会让终端列对齐错位；
- JetBrains Mono 本身不含中文，中文交给 Noto Sans CJK 回退。

安装到用户目录，不需要 `sudo`：

```bash
fontdir="$HOME/.local/share/fonts/JetBrainsMonoNerdFont"
mkdir -p "$fontdir"

base='https://raw.githubusercontent.com/ryanoasis/nerd-fonts/master/patched-fonts/JetBrainsMono/Ligatures'
for f in \
  JetBrainsMonoNerdFontMono-Regular.ttf \
  JetBrainsMonoNerdFontMono-Bold.ttf \
  JetBrainsMonoNerdFontMono-Italic.ttf \
  JetBrainsMonoNerdFontMono-BoldItalic.ttf; do
  curl -fsSL --retry 3 "$base/$f" -o "$fontdir/$f"
done

fc-cache -f "$fontdir"
```

验证：

```bash
fc-match 'JetBrainsMono Nerd Font Mono:style=Regular'
fc-match 'JetBrainsMono Nerd Font Mono:style=Bold Italic'
```

本机输出：

```text
JetBrainsMonoNerdFontMono-Regular.ttf: "JetBrainsMono Nerd Font Mono" "Regular"
JetBrainsMonoNerdFontMono-BoldItalic.ttf: "JetBrainsMono Nerd Font Mono" "Bold Italic"
```

再确认中文回退：

```bash
fc-match 'JetBrainsMono Nerd Font Mono:charset=4e2d'
```

中文“中”会落到 Noto Sans CJK 系列。这样既保留了 JetBrains Mono 的英文字形，又不会出现方块字。

> 生产环境可以把字体固定到 Nerd Fonts 的某个 Release tag，避免 `master` 更新导致字形变化。

## 二、配置 xfce4-terminal

### 1. 先确认配置存储方式

xfce4-terminal 1.1.4 把设置保存在 **xfconf** 的 `xfce4-terminal` channel 中，最终文件是：

```text
~/.config/xfce4/xfconf/xfce-perchannel-xml/xfce4-terminal.xml
```

不是旧版本常见的 `terminalrc`。查看当前设置：

```bash
xfconf-query -c xfce4-terminal -l -v
```

### 2. 字体与界面参数

本次采用的核心参数：

| 参数 | 值 | 说明 |
|:---|:---|:---|
| 字体 | `JetBrainsMono Nerd Font Mono 12` | 关闭“使用系统字体” |
| 背景 | `#1a1b26` | Tokyo Night 深色底 |
| 前景 | `#c0caf5` | 柔和浅色字 |
| 光标 | `#7aa2f7` 块状、不闪烁 | 蓝色块状光标 |
| 选区 | 前景 `#c0caf5`，背景 `#33467c` | 深蓝底选区 |
| 菜单栏 | 默认隐藏 | 需要时按 `F10` |
| 标签页 | 精简模式 | 多标签时更紧凑 |
| 滚动条 | 右侧、覆盖式 | 不占正文宽度 |
| 默认窗口 | `110x30` | 兼顾宽度和高度 |
| 行高缩放 | `1.08` | 给文字留一点呼吸感 |

写入 xfconf：

```bash
set_typed() {
  xfconf-query -c xfce4-terminal -p "/$1" -n -t "$2" -s "$3"
}

set_typed font-name string 'JetBrainsMono Nerd Font Mono 12'
set_typed font-use-system bool false
set_typed font-allow-bold bool true

set_typed color-use-theme bool false
set_typed color-background string '#1a1b26'
set_typed color-foreground string '#c0caf5'
set_typed color-bold-use-default bool true
set_typed color-bold-is-bright bool true

set_typed color-cursor-use-default bool false
set_typed color-cursor string '#7aa2f7'
set_typed color-cursor-foreground string '#1a1b26'

set_typed color-selection-use-default bool false
set_typed color-selection string '#c0caf5'
set_typed color-selection-background string '#33467c'

set_typed color-palette string '#15161e;#f7768e;#9ece6a;#e0af68;#7aa2f7;#bb9af7;#7dcfff;#a9b1d6;#414868;#f7768e;#9ece6a;#e0af68;#7aa2f7;#bb9af7;#7dcfff;#c0caf5'

set_typed background-mode string 'TERMINAL_BACKGROUND_SOLID'
set_typed misc-cursor-shape string 'TERMINAL_CURSOR_SHAPE_BLOCK'
set_typed misc-cursor-blinks bool false
set_typed misc-menubar-default bool false
set_typed misc-slim-tabs bool true
set_typed scrolling-bar string 'TERMINAL_SCROLLBAR_RIGHT'
set_typed overlay-scrolling bool true
set_typed misc-default-geometry string '110x30'
set_typed cell-height-scale double 1.08
```

> **踩坑：xfconf 的属性名是全小写、带连字符的。** 这次会话一开始写成了 `/FontName`、`/ColorBackground` 这样的属性名，命令执行成功但终端完全没变化。用 `xfconf-query -l` 才看到问题，最后删除错误键并重新按 `/font-name` 写入。
>
> 如果已经写错了属性，先确认没有需要保留的终端设置，再重置 channel：
>
> ```bash
> xfconf-query -c xfce4-terminal -r -R -p /
> ```

### 3. 让 Tokyo Night 出现在配色方案列表里

除了直接写 xfconf，还可以把配色方案存成 xfce4-terminal 的 `.theme` 文件，之后就能在“首选项 → 颜色”里直接选择：

```text
~/.config/xfce4/terminal/colorschemes/tokyo-night.theme
```

```ini
[Scheme]
Name=Tokyo Night
ColorBackground=#1a1b26
ColorForeground=#c0caf5
ColorCursor=#7aa2f7
ColorCursorForeground=#1a1b26
ColorSelection=#c0caf5
ColorSelectionBackground=#33467c
ColorSelectionUseDefault=FALSE
TabActivityColor=#f7768e
ColorBold=#c0caf5
ColorBoldUseDefault=TRUE
ColorBoldIsBright=TRUE
ColorPalette=#15161e;#f7768e;#9ece6a;#e0af68;#7aa2f7;#bb9af7;#7dcfff;#a9b1d6;#414868;#f7768e;#9ece6a;#e0af68;#7aa2f7;#bb9af7;#7dcfff;#c0caf5
ColorUseTheme=FALSE
```

### 4. 给正文加一点内边距

xfce4-terminal 没有直接的 padding 选项，但可以通过 GTK CSS 给 VTE 终端控件加内边距：

```text
~/.config/gtk-3.0/gtk.css
```

```css
/* Xfce Terminal: a little breathing room around the text. */
#xfce4-terminal-notebook vte-terminal {
  padding: 10px 14px;
}
```

这里特意加上了 `#xfce4-terminal-notebook` 作用域。如果只写全局的 `vte-terminal`，其他基于 VTE 的终端也会一起被加上 padding，容易产生意料之外的布局变化。

> GTK CSS 只在进程启动时加载。改完后，需要**完全退出所有 xfce4-terminal 窗口再重新打开**。

### 5. 行高 1.08 的取舍

`cell-height-scale` 会调整终端行高，让中英文混排不那么挤。本次设为 `1.08`，并用连续竖线和制表符做了检查，显示正常。

不过终端里的 TUI（tmux、htop、mc 等）依赖字符格对齐，如果换字体后发现制表符有断线，可以把行高改回 `1.0`：

```bash
xfconf-query -c xfce4-terminal -p /cell-height-scale -s 1.0
```

## 三、统一系统默认等宽字体

这是“默认字体不好看”的根源。

在本机的 `zh_CN` 环境下，没有显式设置字体的应用请求通用 `monospace` 时，fontconfig 之前会把它解析成 **Noto Sans Mono CJK SC**。它适合中文，但英文字形并不是我们想要的编程字体。

### 1. fontconfig：让 monospace 优先使用 JetBrains Mono

创建用户级配置：

```text
~/.config/fontconfig/fonts.conf
```

```xml
<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
  <!-- Prefer JetBrains Mono for generic monospace requests.
       Missing CJK glyphs continue to fall back to Noto Sans CJK SC. -->
  <alias binding="same">
    <family>monospace</family>
    <prefer>
      <family>JetBrainsMono Nerd Font Mono</family>
    </prefer>
  </alias>
</fontconfig>
```

刷新缓存并验证：

```bash
fc-cache -f
fc-match monospace
fc-match 'monospace:charset=4e2d'
```

期望结果：

- `fc-match monospace` 返回 JetBrainsMono Nerd Font Mono；
- `fc-match 'monospace:charset=4e2d'` 仍然返回 Noto Sans Mono CJK SC。

`binding="same"` 只影响通用别名 `monospace`，不会强行覆盖应用里明确写出的其他字体名。

### 2. XFCE：系统等宽字体也指向它

```bash
xfconf-query -c xsettings -p /Gtk/MonospaceFontName -s 'JetBrainsMono Nerd Font Mono 10'
```

这样，没有单独指定字体的 GTK 应用、系统工具和部分终端也会优先使用 JetBrains Mono。

## 四、DSH 与 VS Code 的终端是独立的

这是第二轮追问“dsh 或者 vscode 中的终端呢”的关键：**系统终端、DSH 和 VS Code 各自读取自己的配置，不会自动继承 xfce4-terminal 的设置。**

### 1. DSH：写入 Web profile 的 ui-theme

在 DSH Web profile 的 patch 文件中加入：

```text
~/.dsh/profiles/web/cordis.patch.yml
```

```yaml
- id: ui-theme
  name: "@deepseek-ai/dsh-client-ui-theme"
  config:
    codeFontFamily: '"JetBrainsMono Nerd Font Mono", "Noto Sans Mono CJK SC"'
    terminalFontFamily: '"JetBrainsMono Nerd Font Mono", "Noto Sans Mono CJK SC"'
```

`codeFontFamily` 负责代码块，`terminalFontFamily` 负责 DSH 的终端面板。注意 YAML 里的引号：`codeFontFamily` 的值本身需要包含一层双引号，所以外层用单引号包住。

当时 DSH 的侧栏终端插件还没有启用；字体配置先写入 `ui-theme`，等终端插件启用后会直接使用这套 `terminalFontFamily`。

### 2. VS Code：配置编辑器与集成终端

VS Code 的终端由 `terminal.integrated.*` 和 `workbench.colorCustomizations` 控制。把下面这段合并到 User Settings（JSON）：

```json
{
  "editor.fontFamily": "'JetBrainsMono Nerd Font Mono', 'Noto Sans Mono CJK SC', monospace",
  "editor.fontLigatures": true,
  "terminal.integrated.fontFamily": "'JetBrainsMono Nerd Font Mono', 'Noto Sans Mono CJK SC', monospace",
  "terminal.integrated.fontSize": 14,
  "terminal.integrated.lineHeight": 1.2,
  "terminal.integrated.fontLigatures.enabled": true,
  "terminal.integrated.cursorStyle": "block",
  "terminal.integrated.cursorBlinking": false,
  "terminal.integrated.minimumContrastRatio": 1,
  "workbench.colorCustomizations": {
    "terminal.background": "#1a1b26",
    "terminal.foreground": "#c0caf5",
    "terminalCursor.foreground": "#7aa2f7",
    "terminalCursor.background": "#1a1b26",
    "terminal.selectionBackground": "#33467c",
    "terminal.selectionForeground": "#c0caf5",
    "terminal.ansiBlack": "#15161e",
    "terminal.ansiRed": "#f7768e",
    "terminal.ansiGreen": "#9ece6a",
    "terminal.ansiYellow": "#e0af68",
    "terminal.ansiBlue": "#7aa2f7",
    "terminal.ansiMagenta": "#bb9af7",
    "terminal.ansiCyan": "#7dcfff",
    "terminal.ansiWhite": "#a9b1d6",
    "terminal.ansiBrightBlack": "#414868",
    "terminal.ansiBrightRed": "#f7768e",
    "terminal.ansiBrightGreen": "#9ece6a",
    "terminal.ansiBrightYellow": "#e0af68",
    "terminal.ansiBrightBlue": "#7aa2f7",
    "terminal.ansiBrightMagenta": "#bb9af7",
    "terminal.ansiBrightCyan": "#7dcfff",
    "terminal.ansiBrightWhite": "#c0caf5"
  }
}
```

几点说明：

- 字体必须安装在**运行 VS Code 客户端的那台机器**上；Remote-SSH 场景下，远端字体设置不会改变本地渲染。
- `terminal.integrated.minimumContrastRatio` 设为 `1`，避免 VS Code 自动改写终端配色。
- 如果已有 `workbench.colorCustomizations`，只需合并其中的 `terminal.*` 项，不要重复定义整个对象。
- 会话结束时这台机器还没有安装 VS Code，所以当时只提供了配置片段；写这篇文章时 VS Code 已经安装，我也把这套配置写入了本机 `~/.config/Code/User/settings.json`，重新打开终端后生效。

## 五、验证与效果

最终效果：

![Xfce 终端使用 JetBrains Mono 与 Tokyo Night 配色](../../public/images/xfce-terminal-tokyo-night.png)

> 预览内容由脚本生成，展示常规、粗体、斜体、粗斜体、ANSI 16 色、选区、提示符和 Nerd Font 图标。

建议逐项检查：

```bash
# 字体是否解析到 JetBrains Mono
fc-match 'JetBrainsMono Nerd Font Mono:style=Regular'

# 通用 monospace 是否已经指向 JetBrains Mono
fc-match monospace

# 中文是否仍能回退
fc-match 'monospace:charset=4e2d'

# 终端实际生效的字体与配色
xfconf-query -c xfce4-terminal -p /font-name -v
xfconf-query -c xfce4-terminal -p /color-background -v
```

本机结果：

```text
JetBrainsMonoNerdFontMono-Regular.ttf: "JetBrainsMono Nerd Font Mono" "Regular"
JetBrainsMonoNerdFontMono-Regular.ttf: "JetBrainsMono Nerd Font Mono" "Regular"
NotoSansCJK-Regular.ttc: "Noto Sans Mono CJK SC" "Regular"
JetBrainsMono Nerd Font Mono 12
#1a1b26
```

## 六、这次会话的踩坑清单

1. **xfconf 属性名大小写敏感。** `/FontName` 和 `/font-name` 是两个完全不同的键，写错了不会报错，只是不生效。
2. **GTK CSS 选择器要收窄。** 全局 `vte-terminal` 会影响所有 VTE 终端；本次最终限定到 `#xfce4-terminal-notebook vte-terminal`。
3. **改完 GTK CSS 要重启终端进程。** 只开新标签页不一定重新加载 CSS。
4. **字体要分“应用字体”和“系统默认字体”。** xfce4-terminal 的字体、fontconfig 的 `monospace` 别名、XFCE 的等宽字体设置是三层不同的东西。
5. **DSH、VS Code 的终端不继承系统终端。** 它们各有自己的字体配置，需要分别写入。
6. **VS Code 的终端字体必须在客户端机器上。** 只配置远端或只在 xfce4-terminal 里装字体都不够。
7. **窗口标题栏仍跟随 Xfwm 主题。** 本次只调整终端内容区域；如果想让标题栏也变暗，需要改整个桌面的窗口管理器主题，而不是终端配置。
8. **行高不是越高越好。** 1.08 能改善阅读感，但 TUI 制表符对齐是底线，出现断线就回到 1.0。

## 七、改动文件与回滚

本次涉及的配置文件：

| 文件 | 作用 |
|:---|:---|
| `~/.local/share/fonts/JetBrainsMonoNerdFont/` | 字体文件 |
| `~/.config/xfce4/xfconf/xfce-perchannel-xml/xfce4-terminal.xml` | 终端字体、配色、界面设置 |
| `~/.config/xfce4/terminal/colorschemes/tokyo-night.theme` | Tokyo Night 配色方案 |
| `~/.config/gtk-3.0/gtk.css` | 终端内边距 |
| `~/.config/fontconfig/fonts.conf` | 系统默认 `monospace` 别名 |
| `~/.dsh/profiles/web/cordis.patch.yml` | DSH 代码与终端字体 |
| `~/.config/Code/User/settings.json` | VS Code 编辑器与集成终端 |

终端配置可以用 xfconf 重置：

```bash
xfconf-query -c xfce4-terminal -r -R -p /
```

这会清空该 channel 下的所有终端设置，执行前请确认没有其他需要保留的配置。

---

**一句话总结：** 先把字体装好，再让 fontconfig、桌面、终端模拟器和各个应用都指向它；配色和界面细节只是最后一步。这样换机器或重装系统时，按这张配置图逐层恢复即可。
