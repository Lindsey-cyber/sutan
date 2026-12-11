# 苏丹宴会 / 九重夜宴 / 修羅の宴 · 睡前五分钟

开场可以选择进入哪个世界：**苏丹宴会**（波斯 · 一千零一夜）、**九重夜宴**（架空王朝大胤 · 唐宋宫闱）或 **修羅の宴**（战国 · 月隐城）。三条时间线各自独立存档，顶栏「换个故事」随时切换。

一夜一卡的暗黑宫廷小游戏：抽取苏丹密旨 → 选择今夜的猎物 → 3~5 轮夜宴对峙 → 亲手折断苏丹卡（或承受苏丹的怒火）→ 王朝秘闻录 → 黎明幕间（Ink 剧情）→ 下一夜。

## 本地运行

需要 Node.js 18 以上。

```bash
npm install
npm run dev
```

浏览器打开终端里显示的地址（默认 http://localhost:5173）。

## 部署到 Vercel

1. 把仓库导入 Vercel，框架选 Vite（`vercel.json` 已配置好，无需改动）。
2. `api/chat.js` 会自动成为 Edge Function，用来转发 LLM 请求、绕开浏览器跨域限制。
3. 不需要配置任何环境变量。玩家的 Key 只保存在玩家自己浏览器的 localStorage，经代理透传，服务端不保存。

## 玩法要点

- **四种苏丹卡**：杀戮 / 纵欲 / 奢靡 / 征服，分青铜（5 回合）、白银（4 回合）、黄金（4 回合，更难）三个品级。
- **因果红字**：你做过的事会沿着角色关系网传播。杀了巴图，第二天蕾拉和图兰会带着血仇入席。
- **邪道解法**：红色选项，或者在自由输入里出歪招，例如逼人自尽、借刀杀人、逼贪官破产、当众拆穿信仰。高风险、高回报。
- **折卡仪式**：按住卡牌蓄力，或用力划过卡面切割。
- **苏丹的怒火**：失败一次累积一道印记，满三道你就会被处决。宫中活人少于 3 人时，王朝倾覆。
- 右上角可以打开《断卡图鉴》《王朝生死簿》，也可以随时重置时间线。
- 访问 `/?ritual` 可以直接进入折卡仪式，反复调试手感。

## 裁判

- **本地智能裁判**（默认）：不需要 Key，能完整游玩。预设选项走手写剧本；自由输入按意图词、手段、角色软肋、邪道模式、因果倍率打分。
- **LLM 裁判**：在「裁判设置」中填写 OpenAI 兼容接口（已内置 DeepSeek / OpenAI 预设）。启用后，自由输入交给大模型评判和扮演；出错时自动回退到本地裁判。

## 新增世界

每个世界都是 `src/worlds/<id>/` 下的一个包：角色 `characters.ts`、剧本 `script-*.ts`、Ink 幕间 `dynasty.ink`，再加上 `index.ts`（卡牌风味、界面用语、LLM 世界观）。写好后在 `src/worlds/index.ts` 的 `PACKS` 里注册，选择门会自动出现新入口。

## 替换立绘

把图片放进 `public/images/`，用角色 id 命名（九重夜宴的 id：zhaohua 沈昭华、peijing 裴敬之、xiaolie 萧烈、xuanwei 玄微、jingheng 景珩、linwan 林婉、chenge 陈戈、yunsheng 云笙；修羅の宴的 id：asagiri 朝雾、shuzen 堀江主膳、hyoe 雾岛兵卫、kukaku 空觉、hayato 鬼柳隼人、sayo 小夜、inumaru 犬丸、tsukiya 月弥），游戏会自动替换掉 SVG 剪影：

| 文件名 | 角色 |
|---|---|
| selena.png | 塞琳娜 · 苏丹宠妃 |
| jafar.png | 贾法尔 · 王朝宰相 |
| batu.png | 巴图 · 断臂大将军 |
| orion.png | 奥利安 · 禁欲大祭司 |
| kyle.png | 凯尔 · 野心二王子 |
| layla.png | 蕾拉 · 将军夫人 |
| turan.png | 图兰 · 近卫副将 |
| mihr.png | 米赫 · 宫廷乐师 |

建议使用竖版图片，比例约 10:11 或更高；显示时会 `object-cover` 裁切。

## 目录

```
src/
  data/characters.ts   角色、关系网、软肋
  data/cards.ts        卡牌与品级
  data/script-a.ts     剧本：塞琳娜 / 贾法尔 / 巴图 / 奥利安
  data/script-b.ts     剧本：凯尔 / 蕾拉 / 图兰 / 米赫
  story/dynasty.ink    Ink 黎明幕间剧情（标签契约见文件头）
  story/interlude.ts   Ink 运行时与标签解析
  engine/              因果、本地裁判、LLM 裁判、秘闻录生成
  audio/synth.ts       Web Audio 合成音效
  art/                 SVG 卡牌、徽记、角色剪影
  components/          各阶段界面与折卡仪式
api/chat.js            Vercel Edge 代理
```

### Ink 标签契约

在 `dynasty.ink` 中可以使用以下标签：

- `# title:场景名`：场景标题。
- `# speaker:角色id`：标出说话的角色。
- `# wrath:-1` 或 `# wrath:+1`：增减苏丹怒火。
- `# bonus:角色id:整数`：下次与该角色夜宴时的开局进度。
- `# hint:角色id:文本`：下次该角色出现在候选卡上时的红字提示。

游戏注入的变量有 `day`、`wrath`、`st_<id>`、`last_target`、`last_card`、`last_success`、`last_method` 等。
