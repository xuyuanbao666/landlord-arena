<h1 align="center">牌局 · 欢乐斗地主</h1>

<p align="center">一个人开桌，两位电脑玩家陪你叫分、出牌、算分。支持离线对局和本地战绩。</p>

<p align="center">
  <a href="https://github.com/xuyuanbao666/landlord-arena/releases/tag/v1.0.0">下载 v1.0.0</a> &nbsp;·&nbsp; <a href="rules.js">规则引擎</a> &nbsp;·&nbsp; <a href="tests/rules.test.js">对局测试</a> &nbsp;·&nbsp; <a href="README.en.md">English</a>
</p>

<p align="center">
  <img src="docs/readme/plane.svg" width="100%" alt="飞机带单示例。两组三张 3 和 4 组成主体，另带 7 和 8。">
</p>

图里的 `333 444 + 7 8` 是一手飞机带单。相邻的两组三张组成主体，7 和 8 各作一张翅膀。

## 选一种开局方式

| 场景 | 从 [v1.0.0 发布页](https://github.com/xuyuanbao666/landlord-arena/releases/tag/v1.0.0) 选择 |
| --- | --- |
| 电脑上直接玩 | 下载 `landlord-arena-play.html`，用浏览器打开 |
| Android 6.0 及以上 | 下载 `landlord-arena-android-v1.0.0.apk`。测试签名可能与后续版本不兼容 |
| 部署网站或安装 PWA | 解压 `landlord-arena-web-v1.0.0.zip`，发布到 HTTPS 静态站点 |
| 校验下载 | 对照同页 `SHA256SUMS.txt` 中对应文件的摘要 |

也可以下载仓库直接打开 [index.html](index.html)。本地文件可以玩单局，安装和离线缓存需要经浏览器支持的安全来源访问。通过 HTTPS 打开后，iPhone 和 iPad 可在 Safari 分享菜单里选择「添加到主屏幕」。

## 一局如何结算

1. 54 张牌，每人 17 张，留 3 张底牌。你先叫分，取值 0 到 3。地主获得底牌。
2. 跟牌时比较牌型、长度和点数。连续两家不出后，最后出牌者重新获得牌权。提示按钮可以轮换可用出牌。
3. 炸弹、王炸和春天可使分数翻倍。地主一方承担或获得单个农民两倍的分数，三人的积分变化合计为零。

<details>
<summary>查看 14 种牌型与本桌约定</summary>

| 类型 | 牌型 |
| --- | --- |
| 基础牌 | 单张、对子、三张、三带一、三带二 |
| 连续牌 | 顺子、连对、飞机、飞机带单、飞机带对 |
| 四张与特殊牌 | 四带二单、四带二对、炸弹、王炸 |

顺子、连对、飞机主体不能含 2 或王。飞机单翅与四带二单可带同点数两张，飞机主体点数不能重复用作翅膀。两档电脑使用启发式策略，不查看对方的具体手牌。游戏没有联网匹配或真钱交易。

</details>

## 运行与检查

[规则引擎](rules.js) 负责牌型比较、可行出牌和电脑决策。[牌桌](game.js) 处理发牌、叫分、提示与积分。Node.js 18 及以上可直接运行测试，无需安装依赖。

```sh
npm test
python -m http.server 8080 --bind 127.0.0.1
```

打开 <http://127.0.0.1:8080/>。测试对随机 12 张手牌穷举组合，并模拟 100 局检查牌张守恒和终局。部署时保留 [安装清单](manifest.webmanifest)、图标和 [离线缓存脚本](sw.js)，更新静态文件时同步更新缓存版本。
