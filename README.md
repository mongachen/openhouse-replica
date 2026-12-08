# Open House — 五栋小屋的立体书

一本可以翻开的 3D 图版书。五栋来自世界各地的乡土小屋，全部由 Three.js 程序化建模，没有外部模型文件，打开 `index.html` 即可运行。

## 五栋房子

1. **Trullo** — 意大利普利亚的圆顶石屋
2. **Ger** — 蒙古蒙古包
3. **Canal House** — 荷兰阿姆斯特丹运河屋
4. **Riad** — 摩洛哥马拉喀什的庭院宅邸
5. **Turf House** — 冰岛草皮屋

## 玩法

- **Plate 模式**：拖拽环绕、转盘、缩放、换色；每栋有 4–6 个「DAILY LIFE」日常互动开关
- **Cut-out**：剖开外墙看室内
- **Architecture**：爆炸视图，带引线标注
- **Pop-up**：整站变成一本摊在木桌上的立体书——开封面、Raise the house 把印刷图版升成立体模型、翻页换房（升起状态会保持）

## 本地运行

直接用浏览器打开 `index.html`，或起一个静态服务器：

```bash
npx serve .
```

## 在线预览（GitHub Pages）

仓库 Settings → Pages → Source 选 `main` 分支根目录，即可通过
`https://mongachen.github.io/openhouse-replica/` 访问。
