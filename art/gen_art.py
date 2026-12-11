"""
《懿旨》美术素材批量生成脚本（OpenAI 图像 API）

用法：
  1. 安装：      pip install openai
  2. 设置 Key：  export OPENAI_API_KEY=sk-...        （Windows: set OPENAI_API_KEY=sk-...）
  3. 先试 5 张： python gen_art.py base --only cover bg_xiyuan p1_xiaolin
  4. 生成全部底图（每张出 2 个候选）：
                 python gen_art.py base --n 2
  5. 挑图：打开 candidates/ 文件夹，把每组里最满意的一张复制到 final/，
     并改成不带 _v1/_v2 的名字（例如 candidates/p1_xiaolin_v2.png -> final/p1_xiaolin.png）。
  6. 生成表情差分（以 final/ 里的角色立绘为底图改表情，保证是同一个人）：
                 python gen_art.py expressions
     结果直接写进 final/，例如 final/p1_xiaolin_angry.png、final/p1_xiaolin_tender.png。
  7. 把 final/ 里的所有图片放进游戏的 public/images/ 文件夹。

已存在的文件会自动跳过，中途中断后重新运行即可接着生成。
如果模型名报错，用 --model 换一个，例如 --model gpt-image-2.5-flare 或 --model gpt-image-2。
"""

import argparse
import base64
import os
import sys
from pathlib import Path

try:
    from openai import OpenAI
except ImportError:
    sys.exit("请先运行：pip install openai")

ROOT = Path(__file__).parent
CANDIDATES = ROOT / "candidates"
FINAL = ROOT / "final"

STYLE = (
    "画风：古装短剧电影剧照，写实偏绘画质感，唐宋宫廷美学。布光像古装电影剧照：低照度，"
    "烛火暖光与月光冷光交错，浅景深，空气里有细微的烟尘和光晕。色调克制，以墨色、旧红、"
    "暗青、象牙白为主，少量金色点缀，不要大面积金光。画面干净，没有任何文字、水印、边框或 UI。"
)

BG_NOTE = "竖版构图。人物留空或只在远处放很小的人影，给立绘和文字留出位置，画面下方三分之一偏暗。"
PORTRAIT_NOTE = (
    "竖版 9:16，古装短剧里正在发生的一场戏的定格一帧，不是定妆照、不是证件照。"
    "人物在自己的场景里，有前景遮挡、有景深，人物偏画面一侧、占上方三分之二，画面下方三分之一自然暗下去，留给字幕。"
)
NO_POSE = "不要正面直立、双手下垂、居中对称的摆拍姿势，不要看起来像海报或定妆照。"

# 文件名 -> (尺寸, 内容)
BASE = {
    # 场景背景
    "bg_cining":   ("1024x1536", BG_NOTE + "慈宁宫佛堂，深夜。檀木佛龛、一盏长明灯、案上一串念珠和半卷经书，帘幕低垂，青烟袅袅。"),
    "bg_xiyuan":   ("1024x1536", BG_NOTE + "西苑暖阁，冬夜。炭盆火光映着屏风，案上一壶温酒、一只铁扳指，窗外是落雪的松枝。"),
    "bg_hubu":     ("1024x1536", BG_NOTE + "户部值房，深夜。堆满账册的长案，算盘、砚台、烧到一半的蜡烛，墙上挂着舆图。"),
    "bg_garden":   ("1024x1536", BG_NOTE + "御花园，雪夜。结冰的池塘、太湖石、一座小亭，亭中挂着一盏灯笼，远处宫墙。"),
    "bg_road":     ("1024x1536", BG_NOTE + "宫道，夜色。长长的朱红宫墙夹道，地面青石板积着薄雪，远处有一盏移动的灯笼，更鼓楼的剪影。"),
    "bg_camp":     ("1024x1536", BG_NOTE + "北境军帐，风沙之夜。帐内一盏油灯、摊开的军报、一支赤金令箭，帐外是火把和风沙。"),
    "bg_shanggong":("1024x1536", BG_NOTE + "尚宫局女官的居所，黎明前。窗纸透出微蓝的晨光，案上一方掌印、几道封好的懿旨、一面铜镜。"),
    "bg_qianqing": ("1024x1536", BG_NOTE + "乾清宫前，黎明。空旷的汉白玉台阶，殿门半开，晨光从门缝里照出来，台阶上跪着一个很小的人影。"),
    # 封面与卡面
    "cover":        ("1024x1536", "竖版封面。一位身穿深色宫装的女官背影，提着一盏灯笼，走在望不到头的夜色宫道上；她手里握着一卷用朱红蜡封的懿旨，远处宫殿只有一扇窗亮着。"),
    "card_decree":  ("1024x1536", "竖版卡面。俯视角度，一卷展开一半的明黄绢帛懿旨放在深色木案上，一枚朱红蜡封刚刚裂开，旁边是一支毛笔和一盏烛台。"),
    "card_ending":  ("1024x1536", "竖版卡面底图。一道半掩的宫门，门内光亮、门外黑暗，地上落着一片花瓣。"),
    # 角色立绘：每人一场戏的定格瞬间
    "p1_xiaolin":  ("1024x1536", PORTRAIT_NOTE +
        "中近景，85mm 镜头，机位齐胸高、微微仰拍。西苑暖阁，冬夜。前景左下角是炭盆的铜沿和飞起的火星，虚焦；背景是半掩的屏风和窗外落雪的松枝，深度虚化。"
        "大皇子萧凛，三十岁上下，身形高大，轮廓硬朗，左眉骨一道浅疤，鬓边垂下几缕散发；深色窄袖戎服，肩上随意搭一件旧狐皮披风。"
        "他坐在画面右侧的矮榻上，上身侧向画面左方，头却转回来，目光从眉骨下斜斜钉向镜头，像刚被人打断。"
        "双手横握一截断箭，右手拇指按在断口的木刺上，右手无名指一枚磨去棱角的铁扳指反着炭光。下颌绷紧，嘴角往下压，眼里有血丝。"
        "主光是左下方炭盆的橙红火光，照亮他左半张脸和断箭；右半张脸沉在暗里，只留一道窗外雪光的冷蓝轮廓光。" + NO_POSE),
    "p2_xiaoheng": ("1024x1536", PORTRAIT_NOTE +
        "中景，50mm 镜头，平视。雨夜，礼部藏书阁外的回廊。前景左侧是一挂半卷的竹帘，虚焦；廊外雨丝斜落，远处宫灯化成光斑。"
        "二皇子萧珩，二十七八岁，清俊儒雅，眉眼温和。月白襕袍，衣摆被雨气洇湿了一角。"
        "他站在画面右侧三分之一处，胸口朝向廊外的雨幕，头微微侧回，视线越过肩头看向镜头；笑意只在嘴角，眼睛没有笑。"
        "右手执一把湘妃竹折扇，扇骨半开，扇沿轻抵下唇；左手背在身后。"
        "主光是右上方檐下一盏纸灯笼，暖光落在他右颊和扇骨上；左半边是雨夜的冷青色，脸上留着清楚的眼神光。" + NO_POSE),
    "p3_xiaojue":  ("1024x1536", PORTRAIT_NOTE +
        "中近景，35mm 镜头，机位略高、微微俯拍。户部值房，深夜。前景下缘是堆叠的账册和一把算盘，虚焦；背景墙上挂着舆图，沉在暗里。"
        "三皇子萧珏，二十五岁左右，风流倜傥，眼尾上挑。华贵的绛红锦袍，领口微敞，腰间垂一串沉香木算盘珠。"
        "他斜倚在画面左侧的圈椅里，身体朝画面右方，一条腿随意搭在案沿，头歪着看向镜头，嘴角挑起一边笑。"
        "右手掌心向上，一锭小银刚被抛起，悬在掌心上方一寸处。"
        "主光是案上半截蜡烛，从画面下方偏右往上照，金红色的光落在他下颌、银锭和锦袍的暗纹上；背后是浓重的阴影。" + NO_POSE),
    "p4_xiaoche":  ("1024x1536", PORTRAIT_NOTE +
        "中近景，85mm 镜头，浅景深。御花园雪夜的小亭中。前景右侧是一截朱漆亭柱和飘进来的雪花，虚焦；背景是结冰的池面和太湖石，化成冷蓝色的块面。"
        "四皇子萧澈，二十出头，病弱苍白，气质清冷，唇色很淡。月白狐裘裹到下颌，膝上放着一只紫铜手炉。"
        "他侧身坐在石凳上，身体朝画面右方，低头掩唇轻咳，一方素帕按在唇边，帕角沾着一点朱砂红；眼睛从睫毛下抬起，看向镜头。嘴边呼出一缕白气。"
        "主光是左上方亭檐下的灯笼，暖黄色落在狐裘毛尖和他左半张脸上；雪地的冷蓝反光从下方补在下颌。" + NO_POSE),
    "p5_xiaoyan":  ("1024x1536", PORTRAIT_NOTE +
        "中景，50mm 镜头，机位略高、轻微俯拍。慈宁宫佛堂外的回廊，雪夜。前景左上方垂着一盏熄灭的宫灯，虚焦；身后是朱红廊柱和落了薄雪的石阶。"
        "五皇子萧晏，十七八岁的少年，眉眼干净，脸上还带一点稚气。浅青色常服，下摆沾着雪。"
        "他背靠廊柱坐在石阶上，膝盖曲起，双手在胸前紧紧攥着红绳上的一枚小玉佛，指节发白；仰起脸看向镜头，眼眶微红，却没有哭。"
        "主光是右上方佛堂门缝里透出的长明灯暖光，斜切过他的脸和手；左侧是宫墙的冷影。" + NO_POSE),
    "taihou":      ("1024x1536", PORTRAIT_NOTE +
        "中景，50mm 镜头，平视略仰。慈宁宫佛堂，深夜。前景左下角是一盏长明灯的火苗，虚焦；背后佛龛的金身隐在暗处，只透出一点反光，青烟一缕缕升起。"
        "太后，六十岁上下，端庄威严，银白鬓发一丝不乱，插一支素金凤簪；深青色凤纹常服。"
        "她端坐在紫檀圈椅里，身体正对镜头，头微微偏开，眼皮半垂，目光从眼角斜斜落到镜头上。"
        "左手搭在扶手上，右手拇指刚拨过一颗沉香念珠，停住不动。"
        "主光是左下方的长明灯，照亮她左半张脸和念珠，右半张脸沉入暗处，眼角的细纹清晰可见。" + NO_POSE),
}

CHARACTERS = ["p1_xiaolin", "p2_xiaoheng", "p3_xiaojue", "p4_xiaoche", "p5_xiaoyan", "taihou"]

# 表情差分 = 同一场戏里的下一拍表演（动作和表情一起变）
EXPRESSIONS = {
    "p1_xiaolin": {
        "angry":  "他猛地前倾，断箭在手里被攥得弯折，戴扳指那只手的指节发白；眉头压低，眼神死死钉住镜头，像要开口骂人。",
        "tender": "他垂下眼，看着右手的铁扳指，拇指慢慢转动它；眉间松开，紧绷的下颌也松了，像想起了一个旧人。",
    },
    "p2_xiaoheng": {
        "angry":  "折扇刚被合拢，扇骨点在左手掌心；笑意全收，下颌微抬，眼神一下子冷了下来。",
        "tender": "他低头看着半开扇面上的一行旧题字，拇指摩挲扇骨，眉眼松下来，嘴角带一点苦笑。",
    },
    "p3_xiaojue": {
        "angry":  "嘴角的笑还挂着，眼睛却冷了；银锭被他整个攥进拳里，腿从案沿收了回来，身体离开椅背前倾。",
        "tender": "他难得不笑，侧过脸望向画面外的窗，手指一颗颗拨着腰间的算盘珠，神情安静下来。",
    },
    "p4_xiaoche": {
        "angry":  "素帕被攥成一团，他直起背，苍白的脸上眼神锋利，嘴唇抿成一条线。",
        "tender": "素帕摊开在掌心，他低头看着帕角那点朱砂，睫毛垂下，嘴角极轻地弯了一下。",
    },
    "p5_xiaoyan": {
        "angry":  "他撑着廊柱半站起来，玉佛被攥在拳里，少年的脸绷得紧紧的，眼眶通红，咬着牙瞪向镜头。",
        "tender": "他松开手，让玉佛垂在胸前，低头笑了一下，肩膀放松下来，像终于松了口气。",
    },
    "taihou": {
        "angry":  "念珠被她一掌按在扶手上，她抬起眼直视镜头，唇线压平，威仪压人。",
        "tender": "她垂眼看着掌心的念珠，疲惫地叹了口气，肩膀松下来一点，神情里有几分老人的倦意。",
    },
}

EDIT_TEMPLATE = (
    "同一机位、同一场景、同一光线方向，同一个人、同样的脸型、服装和发型。"
    "画面推进到这场戏的下一拍，人物的表情和动作改为：{}"
    "只画这一瞬间的定格，不要文字。"
)


# DeepSeek 写的 prompt（python write_prompts.py 生成）优先于上面手写的版本
_PJ = ROOT / "prompts.json"
if _PJ.exists():
    import json
    for _n, _p in json.loads(_PJ.read_text(encoding="utf-8")).items():
        if _n in BASE and _p.get("prompt"):
            BASE[_n] = (BASE[_n][0], _p["prompt"])
        if _n in EXPRESSIONS:
            EXPRESSIONS[_n] = {k: _p[k] for k in ("angry", "tender") if _p.get(k)} or EXPRESSIONS[_n]


def save(b64: str, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(base64.b64decode(b64))
    print(f"  已保存 {path.relative_to(ROOT)}")


def run_base(client: OpenAI, model: str, n: int, only: list[str] | None) -> None:
    names = only or list(BASE)
    unknown = [x for x in names if x not in BASE]
    if unknown:
        sys.exit(f"未知的文件名：{unknown}\n可用：{list(BASE)}")
    for name in names:
        size, content = BASE[name]
        targets = [CANDIDATES / f"{name}_v{i + 1}.png" for i in range(n)]
        if all(t.exists() for t in targets):
            print(f"跳过 {name}（候选已存在）")
            continue
        print(f"生成 {name} …")
        try:
            res = client.images.generate(
                model=model, prompt=content + "\n" + STYLE, size=size, n=n, quality="high"
            )
        except Exception as e:  # noqa: BLE001
            print(f"  失败：{e}")
            continue
        for item, target in zip(res.data, targets):
            save(item.b64_json, target)


def run_expressions(client: OpenAI, model: str, only: list[str] | None) -> None:
    for name in only or CHARACTERS:
        base = FINAL / f"{name}.png"
        if not base.exists():
            print(f"跳过 {name}：请先把选好的立绘放到 {base.relative_to(ROOT)}")
            continue
        for key, desc in EXPRESSIONS[name].items():
            target = FINAL / f"{name}_{key}.png"
            if target.exists():
                print(f"跳过 {target.name}（已存在）")
                continue
            print(f"生成 {target.name} …")
            try:
                with base.open("rb") as f:
                    res = client.images.edit(
                        model=model, image=f, prompt=EDIT_TEMPLATE.format(desc), size="1024x1536"
                    )
            except Exception as e:  # noqa: BLE001
                print(f"  失败：{e}")
                continue
            save(res.data[0].b64_json, target)


def main() -> None:
    p = argparse.ArgumentParser(description="《懿旨》美术素材生成")
    p.add_argument("step", choices=["base", "expressions"], help="base = 底图候选；expressions = 表情差分")
    p.add_argument("--model", default=os.environ.get("OPENAI_IMAGE_MODEL", "gpt-image-2.5-sunburst"))
    p.add_argument("--n", type=int, default=1, help="每张底图生成几个候选（base 用）")
    p.add_argument("--only", nargs="*", help="只生成这些文件名，例如 --only cover bg_xiyuan")
    a = p.parse_args()

    if not os.environ.get("OPENAI_API_KEY"):
        sys.exit("请先设置环境变量 OPENAI_API_KEY")
    client = OpenAI()
    if a.step == "base":
        run_base(client, a.model, a.n, a.only)
    else:
        run_expressions(client, a.model, a.only)
    print("完成。")


if __name__ == "__main__":
    main()
