# 牌局 · 欢乐斗地主 / Landlord Arena

一个零依赖、响应式、可离线安装的三人斗地主 PWA。你与两位电脑玩家对战，无登录、广告或真实金钱交易。

## 快速开始

- 从 [v1.0.0 发布页](https://github.com/xuyuanbao666/landlord-arena/releases/tag/v1.0.0) 下载 Android APK、独立 HTML 或 Web ZIP；发布页也提供 `SHA256SUMS.txt` 校验文件。
- 直接打开 `index.html` 即可在现代浏览器中进行单机游戏（本地文件模式不支持 PWA 安装与 Service Worker）。
- 推荐在项目根目录运行 `python -m http.server 8080`，然后访问 `http://localhost:8080`。
- 也可将全部文件部署到任意支持 HTTPS 的静态站点。首次联网打开后，可离线启动。

## 游戏功能

- 54 张牌、三人各 17 张，剩余 3 张底牌；0–3 分竞叫地主。
- 14 种牌型：单张、对子、三张、三带一、三带二、顺子、连对、飞机、飞机带单、飞机带对、四带二单、四带二对、炸弹、王炸。
- 自动校验同牌型、同长度及压制关系；两人不出后重置牌权。
- 两档电脑难度、队友合作、提示与循环提示、出牌音效。
- 炸弹、王炸、春天翻倍与零和积分，地主分值为单个农民的两倍。
- 本地战绩、积分及设置；窄屏自动分两行展示手牌。
- 规则约定：顺子、连对、飞机主体不包含 2 或王；飞机单翅和四带二单可以使用同点数两张，飞机主体的点数不能再作为翅膀。每局由人类玩家率先叫分。

## 支持平台

| 平台 | 使用方式 |
| --- | --- |
| Android 6.0+ | 下载发布页中的测试签名 APK 安装；也可用 Chrome 等现代浏览器打开 HTTPS 站点并安装为 PWA |
| iOS / iPadOS | Safari 打开 HTTPS 站点，分享 → 添加到主屏幕 |
| Windows / macOS / Linux | 下载独立 HTML 后用浏览器打开，或解压 Web ZIP 后打开 `index.html`；通过 HTTPS 访问时，支持 PWA 安装的 Chrome / Edge 可安装为独立窗口 |
| Web | 现代浏览器，无需下载额外运行库 |

Android APK 使用 CI 临时测试签名。若后续版本的签名不同，升级时可能需先卸载旧版。此版本不提供 IPA、EXE 或 DMG，不包含网络匹配和联机对战服务器。各浏览器安装能力取决于系统版本及设置。

## 发布到 GitHub Pages

1. 创建一个新仓库（建议 `landlord-arena`），将本目录中的文件及子目录完整上传到 `main` 分支。
2. 打开仓库 Settings → Pages，选择 Deploy from a branch → `main` → `/ (root)` → Save。
3. Pages 构建成功后打开页面，首次访问完成资源缓存。所有相对路径均兼容项目级 Pages 地址。
4. 后续版本更新时需同步修改 `sw.js` 中的缓存版本，避免旧缓存影响更新。

## 目录

```text
index.html            页面与游戏对话框
style.css             响应式牌桌、触控手牌
rules.js              独立规则引擎、合法出牌生成、AI 决策
game.js               发牌、竞叫、轮转、提示、积分与界面状态
manifest.webmanifest  PWA 安装清单
sw.js                 离线资源缓存
icons/                SVG 和 PNG 应用图标
tests/rules.test.js    Node.js 规则与整局模拟测试
```

## 测试

安装 Node.js 18 或更新版本，无需 npm install：

```sh
npm test
```

覆盖牌型识别、比较、随机 12 张手牌穷举合法牌型、100 局模拟 AI 对局的牌张守恒及终止性。

AI 使用启发式决策，不读取对手具体牌面，难度并非专业比赛水平。
