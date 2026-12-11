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
    "画风：电影感古装插画，写实偏绘画质感，唐宋宫廷美学。布光像古装电影剧照：低照度，"
    "烛火暖光与月光冷光交错，浅景深，空气里有细微的烟尘和光晕。色调克制，以墨色、旧红、"
    "暗青、象牙白为主，少量金色点缀，不要大面积金光。画面干净，没有任何文字、水印、边框或 UI。"
)

BG_NOTE = "竖版构图。人物留空或只在远处放很小的人影，给立绘和文字留出位置，画面下方三分之一偏暗。"
PORTRAIT_NOTE = "竖版半身像，纯深色背景，人物居中，平静表情，视线看向画面外侧。"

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
    # 角色基础立绘（平静）
    "p1_xiaolin":  ("1024x1536", PORTRAIT_NOTE + "大皇子萧凛：三十岁上下的武将，身形高大，轮廓硬朗，眉骨有一道浅疤。深色窄袖戎服外罩披风，右手无名指戴一枚磨去棱角的铁扳指。神情克制，带着压抑的怒气。"),
    "p2_xiaoheng": ("1024x1536", PORTRAIT_NOTE + "二皇子萧珩：二十七八岁的文臣，清俊儒雅，眼神温和却深不见底。月白襕袍，手持一把湘妃竹折扇，扇骨半开。"),
    "p3_xiaojue":  ("1024x1536", PORTRAIT_NOTE + "三皇子萧珏：二十五岁左右，风流倜傥，嘴角总带着笑。华贵的绛红锦袍，腰间挂一串沉香木算盘珠，手里把玩着一锭小银。"),
    "p4_xiaoche":  ("1024x1536", PORTRAIT_NOTE + "四皇子萧澈：二十出头，病弱苍白，气质清冷。披月白狐裘，袖中露出紫铜手炉，手里一方叠起的素帕，帕角沾着一点朱砂。"),
    "p5_xiaoyan":  ("1024x1536", PORTRAIT_NOTE + "五皇子萧晏：十七八岁的少年，眉眼干净，带着几分天真和不安。浅青色常服，颈间系红绳挂着一枚小玉佛，手指紧紧攥着玉佛。"),
    "taihou":      ("1024x1536", PORTRAIT_NOTE + "太后：六十岁上下，端庄威严，神情疲惫而锐利。深青色凤纹常服，手捻一串沉香念珠，坐姿笔直。"),
}

CHARACTERS = ["p1_xiaolin", "p2_xiaoheng", "p3_xiaojue", "p4_xiaoche", "p5_xiaoyan", "taihou"]

EXPRESSIONS = {
    "angry":  "动怒：眉头压低，下颌绷紧，眼神锐利",
    "tender": "动情：目光变软，嘴角微松，像是被说中了心事",
}

EDIT_TEMPLATE = "保持这张图的人物、服装、发型、构图、光线和背景完全不变，只把表情改为【{}】。"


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
        for key, desc in EXPRESSIONS.items():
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
