# Open House — 五栋小屋的立体书

一本可以翻开的 3D 图版书。五栋来自世界各地的乡土小屋，全部由 Three.js 程序化建模（没有外部模型或贴图文件），打开 `index.html` 就能玩。

A pop-up booklet of five vernacular houses. Everything is modelled procedurally in Three.js — no model or texture files. Open `index.html` and play.

## 五栋房子

| No. | 房子 | 地点 |
| --- | --- | --- |
| 1 | Trullo 圆顶石屋 | 意大利 · 普利亚 · 阿尔贝罗贝洛 |
| 2 | Ger 蒙古包 | 蒙古 · 后杭爱 |
| 3 | Canal house 运河屋 | 荷兰 · 阿姆斯特丹 · 赫伦格拉赫特 |
| 4 | Riad 庭院宅邸 | 摩洛哥 · 马拉喀什 · 老城 |
| 5 | Turf house 草顶屋 | 冰岛 · 斯科加尔 |

## 玩法

- **图版 Plate**：拖拽环绕、滚轮缩放；`Front` / `Plan` 切到正面与平面，`Turn` 开转台；底部色板换外立面配色。
- **剖切 Cut-out**：沿剖切面把外墙切开，看进屋里（家具、炉火、楼梯都在）。
- **构造 Architecture**：爆炸视图，零件按装配顺序分开，带引线标注。
- **立体书 Pop-up**：整站变成一本摊在木桌上的立体书 —— 开封面、`Raise the house` 把印刷图版升成立体模型、左右翻页换房（升起状态会保持）。
- **日常 DAILY LIFE**：每栋房子 5–6 个日常开关（生火、点灯、晾衣服、赶羊、极光……），点模型上的圆点或底部按钮都行，每个开关都有一张说明卡。
- **时间**：白天 / 黄昏 / 夜晚三套灯光。
- **语言**：右上角 中文 / EN 切换，默认跟随浏览器语言，选择会被记住。

## 键盘

| 键 | 作用 |
| --- | --- |
| `←` `→` | 换房（立体书里是翻页） |
| `1`–`5` | 直接跳到某一栋 |
| `C` / `A` | 剖切 / 构造 |
| `T` | 转台 |
| `N` | 切换白天 / 黄昏 / 夜晚 |
| `Esc` | 关掉说明卡 |

## 本地运行

零构建：没有 npm、没有打包步骤，双击 `index.html` 即可（`file://` 也能跑）。也可以起一个静态服务器：

```bash
python3 -m http.server 8765
# 然后打开 http://localhost:8765/
```

## 在线预览（GitHub Pages）

仓库 Settings → Pages → Source 选 `main` 分支根目录，即可通过
`https://mongachen.github.io/openhouse-replica/` 访问。

## 文件结构

```
index.html          页面骨架与全部样式
js/three.min.js     three.js r149（随仓库内置，不走 CDN）
js/kit.js           建模工具箱：程序化贴图、PBR 材质、倒角几何、通用道具
js/engine.js        渲染器、正交/透视相机、剖切、爆炸视图、热点、立体书场景
js/houses-a.js      1 Trullo · 2 Ger
js/houses-b.js      3 Canal house
js/houses-c.js      4 Riad
js/houses-d.js      5 Turf house
js/i18n.js          界面文案（中 / 英）
js/main.js          页面装配：标签页、底部栏、语言、时间、立体书按钮
```

想加一栋房子：在 `js/houses-*.js` 里 `HOUSES.push({ id, no, nav, title, place, intro, colors, build })`，用 `Kit` 的 `box / cyl / lathe / blob / mesh` 等接口建模，再在 `index.html` 里多引一个脚本即可。
