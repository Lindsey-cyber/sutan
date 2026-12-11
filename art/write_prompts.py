"""
让 DeepSeek 先给每个人物设计一场戏，再按短剧分镜方法写生图 prompt。
不调用任何生图接口，只写 prompts.json。

用法：
  export DEEPSEEK_API_KEY=sk-...
  python write_prompts.py                 # 写全部人物
  python write_prompts.py --only p1_xiaolin
之后 gen_art.py 会优先读取 prompts.json 里的人物 prompt。
"""

import argparse
import json
import os
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).parent
OUT = ROOT / "prompts.json"

WORLD = (
    "世界观：架空王朝大胤。老皇帝病重弥留，太医密报只剩七夜。储君未立，太后半掌朝政。"
    "玩家是慈宁宫最得力的心腹女官，黄昏拆太后一道不可拒绝的懿旨，白昼在五位争储的皇子间走钢丝，"
    "入夜在烛影灯火下与其中一位皇子对峙。画面里的镜头就是女官（玩家）的视线，人物看向镜头 = 看着女官。"
)

CHARACTERS = {
    "p1_xiaolin": "大皇子萧凛，三十岁上下，镇北王，嫡长子却失势。武将，身形高大，轮廓硬朗，左眉骨一道浅疤。深色窄袖戎服、旧狐皮披风，右手无名指一枚磨去棱角的铁扳指。常在西苑暖阁，炭盆、温酒、窗外落雪的松枝。他恨太后压他，却又放不下边关的旧部。开场戏：女官深夜登门，他坐在阴影里擦一截断箭，头也不抬。",
    "p2_xiaoheng": "二皇子萧珩，二十七八岁，礼部领衔，清流之首。清俊儒雅，眼神温和却深不见底。月白襕袍，一把湘妃竹折扇。最会说漂亮话，每句话都留后手。常在礼部藏书阁或雨夜回廊。",
    "p3_xiaojue": "三皇子萧珏，二十五岁左右，掌户部度支，人称笑面财神。风流倜傥，嘴角总带笑。绛红锦袍，腰间一串沉香木算盘珠，喜欢把玩一锭小银。常在户部值房，账册堆成山。笑是他的盔甲，账本里藏着能要人命的东西。",
    "p4_xiaoche": "四皇子萧澈，二十出头，南书房病公子，诗画闲王。病弱苍白，气质清冷。月白狐裘，紫铜手炉，一方素帕，帕角沾着一点朱砂（是朱砂还是血，女官看不清）。常在御花园雪夜小亭或南书房画案前。看似不争，其实什么都看在眼里。",
    "p5_xiaoyan": "五皇子萧晏，十七八岁，在慈宁宫太后膝下长大的少年。眉眼干净，带几分天真和不安。浅青色常服，颈间红绳挂一枚小玉佛，紧张时会攥住它。常在慈宁宫佛堂外廊。他把女官当成姐姐，也是最容易被利用的人。",
    "taihou": "太后，六十岁上下，端庄威严，疲惫而锐利。深青色凤纹常服，银白鬓发，一串沉香念珠。在慈宁宫佛堂。她是女官的主子，也是最危险的人；她看女官的眼神，永远在估价。",
}

SYSTEM = """你是古装短剧的导演兼分镜师。你要为一款竖屏网页叙事游戏设计人物立绘：每张立绘都是一场戏里定格的一帧剧照，不是定妆照。

先做情境设计，再写画面。情境要有人味儿：这场戏是几更天、为什么女官会在这里、他/她刚刚在做什么、刚说了什么或正要说什么、心里压着什么事。从这个情境里找到最有戏的那一瞬间来定格。

写生图提示词（中文）时，严格按这五步顺序组织正文，写成一段连贯的画面描述：
1. 画幅与取景：竖版 9:16，景别（中景/中近景/近景），精确焦段（如 50mm、85mm），机位高度（齐胸、略高俯拍、略低仰拍），视觉焦点在哪。
2. 空间层次：在哪个房间、前景有什么虚焦遮挡物、中景和背景有什么陈设，人物占画面哪一侧。人物偏画面一侧、占上方三分之二，画面下方三分之一自然暗下去，留给字幕。
3. 人物落位与朝向：坐还是站、在画面左侧还是右侧；胸口身体朝向和转头方向分开写；四肢姿态；视线落在哪里；手里拿着什么物件、怎么拿。
4. 定格神态：只写这一瞬间看得见的静态细节（下颌绷紧、指节攥白、笑意僵在嘴角、目光钉在某处），不写空泛的心理词，也不写连续变化过程，不用“先、然后、渐渐”。
5. 光线与排除：主光从画面哪一侧打来、什么颜色、照亮哪半张脸，暗部是否保留眼神光；全片统一画风是古装短剧电影剧照、写实偏绘画质感、低照度烛火暖光与月光冷光；结尾写排除项：不要正面直立、双手下垂、居中对称的摆拍，不要文字、水印、边框。
不要写“机位在轴线左侧”“反打”这类生图模型看不懂的术语；不要写“氛围感拉满”这类空话。人物外貌、服装、标志性道具必须与设定一致。

再写这场戏的“下一拍”表演变化，用于在同一张图上改图（同机位、同光线、同人同服装）：
- angry（被激怒/攻守易主的那一拍）和 tender（被说中心事、防线松开的那一拍）。
- 每一拍按“眼神先定住 → 情绪渗出到脸 → 身体重心或手上动作落定”的顺序想清楚，但只写最后定格的那一瞬间：表情 + 手和道具的具体变化 + 身体重心变化。一两句话，具体到动作。

最后写一条 loop（3 秒以内可来回循环的微动，用于以后做图生视频）：只写细小、可往返的动作和环境动态，如呼吸起伏、烛火摇曳、雪/雨/青烟飘动、手指轻转扳指、睫毛微颤；镜头固定或极慢推近；不要大动作、不要开口说话、不要转场。

只输出 JSON，格式：
{"scene": "情境设计，三到五句，像剧本场景说明", "prompt": "生图提示词", "angry": "下一拍：动怒", "tender": "下一拍：动情", "loop": "3 秒循环微动"}"""


def ask(model: str, name: str, bio: str) -> dict:
    body = {
        "model": model,
        "messages": [
            {"role": "system", "content": SYSTEM},
            {"role": "user", "content": f"{WORLD}\n\n人物：{bio}\n\n请为这个人物设计一场戏并写出 JSON。"},
        ],
        "response_format": {"type": "json_object"},
        "temperature": 1.0,
    }
    req = urllib.request.Request(
        "https://api.deepseek.com/chat/completions",
        data=json.dumps(body).encode(),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {os.environ.get('DEEPSEEK_API_KEY', '')}",
        },
    )
    with urllib.request.urlopen(req, timeout=600) as r:
        data = json.load(r)
    return json.loads(data["choices"][0]["message"]["content"])


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--model", default="deepseek-v4-pro")
    p.add_argument("--only", nargs="*")
    a = p.parse_args()
    if not os.environ.get("DEEPSEEK_API_KEY"):
        sys.exit("请先设置环境变量 DEEPSEEK_API_KEY")
    result = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    for name in a.only or list(CHARACTERS):
        print(f"DeepSeek 正在设计 {name} …")
        try:
            result[name] = ask(a.model, name, CHARACTERS[name])
        except Exception as e:  # noqa: BLE001
            print(f"  失败：{e}")
            continue
        OUT.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"  {result[name].get('scene', '')[:60]}…")
    print(f"已写入 {OUT.name}")


if __name__ == "__main__":
    main()
