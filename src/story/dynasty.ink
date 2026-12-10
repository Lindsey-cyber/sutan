// ═══════════════════════════════════════════════════════════
//  《苏丹宴会》王朝幕间剧情
//  入口：ChoosePathString("dawn")
//  标签：# title:场景名  # speaker:角色id
//        # wrath:±1  # bonus:角色id:整数  # hint:角色id:文本
// ═══════════════════════════════════════════════════════════

VAR day = 2
VAR wrath = 0
VAR alive_count = 8
VAR kills_total = 0
VAR st_selena = "normal"
VAR st_jafar = "normal"
VAR st_batu = "normal"
VAR st_orion = "normal"
VAR st_kyle = "normal"
VAR st_layla = "normal"
VAR st_turan = "normal"
VAR st_mihr = "normal"
VAR last_target = "batu"
VAR last_card = "kill"
VAR last_success = true
VAR last_method = "正道"

// ───────────────────────── 工具函数 ─────────────────────────

=== function name_of(id) ===
{ id:
- "selena": ~ return "塞琳娜"
- "jafar": ~ return "贾法尔"
- "batu": ~ return "巴图"
- "orion": ~ return "奥利安"
- "kyle": ~ return "凯尔"
- "layla": ~ return "蕾拉"
- "turan": ~ return "图兰"
- "mihr": ~ return "米赫"
}
~ return "某人"

=== function status_of(id) ===
{ id:
- "selena": ~ return st_selena
- "jafar": ~ return st_jafar
- "batu": ~ return st_batu
- "orion": ~ return st_orion
- "kyle": ~ return st_kyle
- "layla": ~ return st_layla
- "turan": ~ return st_turan
- "mihr": ~ return st_mihr
}
~ return "dead"

=== function alive(id) ===
~ return status_of(id) != "dead"

=== function id_of(n) ===
{ n:
- 1: ~ return "selena"
- 2: ~ return "jafar"
- 3: ~ return "batu"
- 4: ~ return "orion"
- 5: ~ return "kyle"
- 6: ~ return "layla"
- 7: ~ return "turan"
- 8: ~ return "mihr"
}
~ return ""

// 按固定顺序找第一个活着的人（排除 except）
=== function first_alive(except) ===
~ return first_alive_from(except, 1)

=== function first_alive_from(except, n) ===
{ n > 8:
    ~ return ""
}
~ temp id = id_of(n)
{ id != except and alive(id):
    ~ return id
}
~ return first_alive_from(except, n + 1)

// 随机找一个活着的人（排除 except）
=== function random_alive(except) ===
~ return random_alive_try(except, 0)

=== function random_alive_try(except, n) ===
{ n > 24:
    ~ return first_alive(except)
}
~ temp id = id_of(RANDOM(1, 8))
{ id != except and alive(id):
    ~ return id
}
~ return random_alive_try(except, n + 1)

// 昨夜之事最在意的人：恋人、配偶、主人、仇敌……死了就往下找
=== function watcher_of(t) ===
~ temp a = ""
~ temp b = ""
{ t:
- "selena":
    ~ a = "kyle"
    ~ b = "orion"
- "jafar":
    ~ a = "mihr"
    ~ b = "batu"
- "batu":
    ~ a = "layla"
    ~ b = "turan"
- "orion":
    ~ a = "kyle"
    ~ b = "selena"
- "kyle":
    ~ a = "selena"
    ~ b = "jafar"
- "layla":
    ~ a = "batu"
    ~ b = "turan"
- "turan":
    ~ a = "batu"
    ~ b = "layla"
- "mihr":
    ~ a = "jafar"
    ~ b = "kyle"
}
{ a != "" and alive(a):
    ~ return a
}
{ b != "" and alive(b):
    ~ return b
}
~ return random_alive(t)

// ───────────────────────── 入口 ─────────────────────────

=== dawn ===
// 非流血之夜有四成概率改播宫廷日常，让王朝生活更有层次
{ not (last_success and last_card == "kill") and RANDOM(1, 10) <= 4:
    -> court_pick
}
{ last_success and last_card == "kill":
    -> kill_branch
}
{ last_success and (last_card == "lust" or last_card == "conquer" or last_card == "luxury"):
    -> desire_branch
}
{ not last_success:
    -> summons
}
-> court_pick

=== kill_branch ===
{ last_target:
- "batu":
    { alive("layla") or alive("turan"):
        -> funeral_batu
    }
- "layla":
    { alive("batu"):
        -> funeral_layla
    }
- "selena":
    { alive("kyle"):
        -> funeral_selena
    }
- "kyle":
    { alive("selena") or alive("orion"):
        -> funeral_kyle
    }
- "jafar":
    { alive("mihr") or alive("kyle"):
        -> funeral_jafar
    }
}
-> white_silk

=== desire_branch ===
{ last_card:
- "lust": -> rumor_lust
- "conquer": -> shame_conquer
- "luxury": -> gold_luxury
}
-> court_pick

// ═══════════════════════ 优先级 1：葬礼与复仇 ═══════════════════════

=== funeral_batu ===
独臂者的白幡 # title:独臂者的白幡
天亮时，将军府的门楣挂起了白幡。巴图的棺木比常人短一截——工匠说少一条胳膊就省一尺楠木，宰相府已派人来核过账。
{ last_method != "正道":
    宫里都在传，大将军死于「{last_method}」。没有人敢把这几个字说出声。
}
{ alive("layla"):
    蕾拉没有哭。她跪在棺前，把巴图那只空袖子一寸一寸叠好，像在折一封永远寄不出去的信。
    「他说过，北境的风会把他的名字吹回来。宠臣大人，今天的风，是从你那边吹来的。」 # speaker:layla
}
{ alive("turan"):
    图兰守在灵柩旁，一夜之间瘦得像一把出了鞘的刀。
    「主人的仇，我一笔一笔记着。」 # speaker:turan
}
* { alive("layla") } [为蕾拉献上一束白玫瑰]
    蕾拉接过玫瑰，指尖在你掌心停了一瞬，冷得像井水。 # bonus:layla:12
    { alive("turan"):
        图兰看见了。他把那一瞬，也记进了账里。 # hint:turan:他看见你碰了主母的手，獒犬在磨牙
    }
* { alive("turan") } [当众为将军洒一杯送行酒]
    你把酒洒在棺前。图兰盯了你很久，终于低下了头。 # bonus:turan:10
    { alive("layla"):
        蕾拉却笑了。那是寡妇看凶手演戏时才有的笑。 # hint:layla:面纱下的刀，正对着你的喉咙
    }
* [托病不去，只送一车楠木]
    你送去整整一车楠木，够把将军的左臂也补齐。苏丹听说后，夸你周到。 # wrath:-1
    { alive("layla"):
        蕾拉把楠木一根根劈了当柴，烧了一整夜。 # bonus:layla:-10
    }
    { alive("turan"):
        图兰在灰烬里捡出一枚烧弯的钉子，收进了怀里。 # bonus:turan:-10
    }
- -> END

=== funeral_layla ===
面纱落地 # title:面纱落地
将军府一夜之间静得像座空营。蕾拉的面纱被叠放在铜盘里，盘边压着一枚她出嫁时戴的旧家徽。
巴图坐在门槛上，用仅剩的一只手给自己灌酒，酒顺着胡子淌进了铠甲。
「她总说我只会打仗，不会过日子。」他把酒囊摔得粉碎，「现在我连日子都没有了。」 # speaker:batu
{ alive("turan"):
    图兰跪在将军身后，像一块不会说话的墓碑。
}
「谁干的？宠臣大人，你是苏丹的耳朵，你一定知道。」 # speaker:batu
* { alive("jafar") } [低声说出贾法尔的名字]
    巴图的独臂攥得咯吱作响。他没再说话，只是站起来，去擦他的刀。 # bonus:batu:15 # hint:jafar:巴图提刀去了宰相府，贾法尔夜夜惊醒
* [陪将军喝完这一夜的酒]
    你们喝到天亮。他醉倒前抓着你的手腕喊「蕾拉」，你没有挣开。 # bonus:batu:8
    { alive("turan"):
        图兰把你们一一扶上榻，眼神比刀还冷。 # hint:turan:他记得你那夜握着将军的手不放
    }
* [进言苏丹趁机收他兵权]
    苏丹很满意：一个没了妻子的将军，比一把没鞘的刀好收。 # wrath:-1 # bonus:batu:-12 # hint:batu:兵符被收那天，他想起了你的脸
- -> END

=== funeral_selena ===
毒蔷薇凋谢 # title:毒蔷薇凋谢
后宫照例把塞琳娜的胭脂、香膏和十七件绸裙分给了下一位宠妃，分得比遗嘱还快。
{ last_method != "正道":
    宦官们私下嚼舌：宠妃是「{last_method}」没的，死时手里还攥着一支蔷薇簪。
}
凯尔不能为她戴孝。他只能在长廊尽头站着，假装在看一只并不存在的鸟。
「宠臣大人，你知道吗？她死前最后一句话是骂我。」他笑得很难看，「真像她。」 # speaker:kyle
{ alive("orion"):
    「妖孽归尘，圣火自净。」 # speaker:orion
    奥利安从廊下走过，长袍扫过凯尔的靴尖，连脚步都没停。
}
* [替凯尔挡住众人视线]
    你侧身站到他面前，让他的眼泪只落在你一个人的影子里。 # bonus:kyle:12
    { alive("orion"):
        奥利安在廊下回头看了一眼。他的学生，从未在他面前哭过。 # hint:orion:他看见你替凯尔遮泪，疑你蛊惑弟子
    }
* [向苏丹密报王子落泪]
    苏丹听完只说了一句「有趣」，赏你一盘冰镇石榴。 # wrath:-1 # hint:kyle:他知道是谁把那滴眼泪卖给了父王
* [把那支蔷薇簪还给他]
    凯尔接过簪子，攥得指节发白。「这算什么？赔罪，还是嘲笑？」 # bonus:kyle:6 # hint:kyle:那支蔷薇簪，他夜夜藏在枕下
- -> END

=== funeral_kyle ===
空悬的王座 # title:空悬的王座
二王子的灵柩从偏门抬出，苏丹没有出席，只派人送来一句话：「庶子，不必鸣钟。」
{ last_method != "正道":
    城里的说书人已把这桩事编成了新段子，题目就叫「{last_method}」，一场收两个铜板。
}
{ alive("selena"):
    塞琳娜没有资格穿白。她穿着最艳的石榴红坐在窗下，一针一针地绣，针脚却全是乱的。
    「别看我，宠臣大人。我在绣一件他永远穿不上的龙袍。」 # speaker:selena
}
{ alive("orion"):
    奥利安亲自主持了火葬。火舌舔上棺木时，这位三十年不动声色的大祭司，背影晃了一下。
    「我教过他敬畏诸神。」他低声道，「我没教过他敬畏人心。」 # speaker:orion
}
* { alive("selena") } [悄悄给塞琳娜送去白纱]
    第二天，那件白纱被缝进了石榴红裙的里衬。 # bonus:selena:12
    { alive("orion"):
        奥利安听说了此事，在神殿里多点了一盏灯。 # hint:orion:他怀疑你与那妖妃串通，害死了凯尔
    }
* { alive("orion") } [陪大祭司守到圣火熄灭]
    你们一言不发，直到余烬冷透。奥利安临走时，把凯尔的启蒙经卷塞给了你。 # bonus:orion:12
    { alive("selena"):
        塞琳娜在窗口看见了。她咬断了绣线。 # hint:selena:她认定你投靠了那个老和尚
    }
* [提议苏丹追封王子]
    苏丹想了想，追封了凯尔为「安静亲王」。满朝都夸你善解圣意。 # wrath:-1
    { alive("selena"):
        塞琳娜把那道追封诏书剪成了纸花。 # bonus:selena:-10
    }
    { alive("orion"):
        奥利安说：亡者不需要头衔，生者才需要。 # bonus:orion:-10
    }
- -> END

=== funeral_jafar ===
金秤断了 # title:金秤断了
天还没亮，宰相府就被贴上了封条。抄家的兵丁在地窖里挖出一整面金砖墙，有人在墙缝里找到了贾法尔的假牙——也是金的。
{ alive("mihr"):
    米赫坐在宰相府外的石狮上，抱着乌德琴弹一支轻快的哀歌。
    「老主人死了，他的秘密却还活着，正在找新主人。」他冲你眨眨眼，「宠臣大人，要不要出个价？」 # speaker:mihr
}
{ alive("kyle"):
    凯尔站在街角，脸色难看。替他筹钱的那杆金秤断了，他的王位，一下子轻了好几斤。
    「贾法尔欠我一个承诺。现在，我该找谁去要账？」 # speaker:kyle
}
* { alive("mihr") } [买下贾法尔的私账本]
    米赫把账本推给你，琴弦铮地一响。「买卖愉快。别忘了，我也会把你买过它这件事卖掉。」 # bonus:mihr:10
    { alive("kyle"):
        这个消息当天黄昏就传进了凯尔的耳朵。 # hint:kyle:他听说贾法尔的账本落进了你手里
    }
* { alive("kyle") } [许诺替凯尔补上亏空]
    凯尔盯着你看了很久：「你比那老狐狸贵，还是便宜？」 # bonus:kyle:12 # hint:kyle:你许过的金子，他一枚一枚记着
* [把抄家清单献给苏丹]
    苏丹数到第三页就笑出了声，第五页就睡着了。 # wrath:-1
    { alive("mihr"):
        清单里少了一样东西：一把乌德琴。米赫没有道谢。 # bonus:mihr:-10
    }
    { alive("kyle"):
        清单上写着，宰相每年给二王子拨多少金子。凯尔再没在宴上笑过。 # bonus:kyle:-12
    }
- -> END

=== white_silk ===
黎明的白绫 # title:黎明的白绫
天亮前，有人从井里打上来一条白绫，又湿又沉。不到正午，整座宫城都知道了{name_of(last_target)}的死讯。
{ last_method != "正道":
    流言里说，那是「{last_method}」。流言总比仵作说得更准。
}
{ alive("mihr") and last_target != "mihr":
    米赫在回廊里调琴，顺口唱了半句新词：「金杯盛蜜酒，白绫系落花——」
    「别瞪我，宠臣大人。死人不付钱，活人才付。」 # speaker:mihr
- else:
    回廊里少了琴声，多了猫叫。宫女们把{name_of(last_target)}的遗物装进樟木箱，箱子比人还安静。
}
{ kills_total >= 3:
    已经第{kills_total}个了。厨房开始按人头少做饭，省下的面粉被拿去做了白灯笼。
}
* [为死者守灵一夜]
    ~ temp w = random_alive(last_target)
    你在灵前坐到鸡鸣。有人透过窗纸看见了你的侧影，说你哭了。 # bonus:{w}:8
* [买通说书人改写流言]
    ~ temp w2 = random_alive(last_target)
    第二天，说书人把凶手改成了一只发疯的孔雀。听众不信，但都笑了。 # hint:{w2}:有人花钱改了说书人的词
* [向苏丹复命，领赏]
    ~ temp w3 = random_alive(last_target)
    苏丹赏了你一匹缎子，颜色正好是白的。 # wrath:-1 # bonus:{w3}:-10
- -> END

// ═══════════════════════ 优先级 2：欲望的余波 ═══════════════════════

=== rumor_lust ===
~ temp t = last_target
~ temp w = watcher_of(t)
枕边的流言 # title:枕边的流言
天还没亮，井边的洗衣妇已经在嚼舌：昨夜{name_of(t)}的衣带，是被谁的手解开的。
{ last_method != "正道":
    她们还说，用的是「{last_method}」的手段——说到这里，就压低声音，彼此推搡着笑。
}
{ alive(t):
    { t:
    - "selena":
        「别得意。我只是想看看，苏丹的宠物在床上会不会也摇尾巴。」 # speaker:selena
    - "jafar":
        「昨夜的账，我会记得的。」贾法尔整了整头巾，「利息另算。」 # speaker:jafar
    - "batu":
        「……把昨夜的事忘了。」巴图背过身去，耳根却红得像北境的落日。 # speaker:batu
    - "orion":
        「诸神看见了。」奥利安的声音在抖，「可诸神……一句话也没说。」 # speaker:orion
    - "kyle":
        「你在我梦里过了一夜，又在我床上过了一夜。」凯尔舔了舔唇，「下一夜，收租。」 # speaker:kyle
    - "layla":
        「面纱是用来遮脸的，宠臣大人。」蕾拉理了理鬓发，「不是用来遮你留下的痕迹。」 # speaker:layla
    - "turan":
        图兰一句话也没说，只把你昨夜落下的指环放在你掌心，转身就走。
    - "mihr":
        「我写了一首新曲子，叫《昨夜》。」米赫拨了一下琴弦，「你要买断，还是让我唱遍全城？」 # speaker:mihr
    }
}
{ w != "" and w != t:
    {name_of(w)}在回廊里与你擦肩而过，目光像一根浸过醋的针。
}
* [压住流言，保全名节]
    你撒出去的银币，够让半个宫城的洗衣妇闭嘴三天。 # bonus:{t}:10
    { w != "" and w != t:
        可钱封得住嘴，封不住眼睛。 # hint:{w}:他听说了{name_of(t)}与你那夜的事
    }
* [任它烧，越旺越好]
    流言长了翅膀，飞进了每一扇窗。{name_of(t)}一整天没敢出门。 # bonus:{t}:-6
    { w != "" and w != t:
        而{name_of(w)}，在流言里听出了别的东西。 # bonus:{w}:8
    }
* [把流言献给苏丹当笑话]
    苏丹笑得打翻了葡萄盘，说你比宫廷小丑还有用。 # wrath:-1 # bonus:{t}:-12 # hint:{t}:他知道是你把那一夜讲给了苏丹听
- -> END

=== shame_conquer ===
~ temp t = last_target
~ temp w = watcher_of(t)
跪下的影子 # title:跪下的影子
一夜之间，宫里所有人都知道{name_of(t)}在你面前低了头。仆役们走路都绕开那片地砖，好像跪痕还留在上面。
{ last_method != "正道":
    据说你用了「{last_method}」。手段越脏，传得越快。
}
{ alive(t):
    { t:
    - "selena":
        塞琳娜对着铜镜补了三遍胭脂，还是盖不住眼角那一点青。「笑吧。明年今日，我会让你跪着笑。」 # speaker:selena
    - "jafar":
        「我这辈子只向金子弯过腰。」贾法尔摸着自己的膝盖，「你是第二个。这让我很不舒服。」 # speaker:jafar
    - "batu":
        「北境的蛮王砍了我一条胳膊，也没让我跪下。」巴图的独臂在发抖，「你做到了。」 # speaker:batu
    - "orion":
        「圣火昨夜熄了一刻。」奥利安低头看着自己的手，「我第一次知道，原来跪着也能祈祷。」 # speaker:orion
    - "kyle":
        「你让一个王子跪下了。」凯尔笑得像在咬碎玻璃，「我会把这一幕，刻在我登基的台阶上。」 # speaker:kyle
    - "layla":
        「我是贵族的女儿。」蕾拉的面纱湿了一角，「也是你的……算了，我不说。」 # speaker:layla
    - "turan":
        「奴隶的膝盖，本来就是用来跪的。」图兰垂着眼，「只是我以为，这辈子只跪一个人。」 # speaker:turan
    - "mihr":
        「跪一跪又不掉肉。」米赫拍了拍膝上的灰，琴弦却断了一根，「只是曲子会记得。」 # speaker:mihr
    }
}
{ w != "" and w != t:
    {name_of(w)}听说了这件事，整个早晨都没有用早膳。
}
* [私下扶起，替其遮羞]
    你在无人处伸出手。{name_of(t)}犹豫了很久，还是握住了。 # bonus:{t}:12
    { w != "" and w != t:
        这一幕被人看见了。 # hint:{w}:他看见你扶起了{name_of(t)}，猜不透你图什么
    }
* [当众再踩一脚]
    你在朝会上提起昨夜，笑声像石子一样砸下去。 # bonus:{t}:-10 # hint:{t}:昨夜之辱，他发誓要你十倍偿还
    { w != "" and w != t:
        {name_of(w)}在人群里看着你，第一次露出了畏惧。 # bonus:{w}:10
    }
* [请苏丹赐其一副金镣铐]
    苏丹拍手称妙，镣铐当天就送到了，上面刻着你的名字。 # wrath:-1 # bonus:{t}:-15
- -> END

=== gold_luxury ===
~ temp t = last_target
~ temp w = watcher_of(t)
金子的余温 # title:金子的余温
清晨，当铺门口排起了长队。有人认出队尾那个抱着锦盒的身影，正是{name_of(t)}的家仆。
{ last_method != "正道":
    放债的银商说，这笔账是「{last_method}」做出来的，利息比沙漠的太阳还毒。
}
{ alive(t):
    { t:
    - "selena":
        「我把苏丹赐的夜明珠当了。」塞琳娜笑得很轻，「反正他也记不得赐过谁。」 # speaker:selena
    - "jafar":
        「三十年，我数过的金子能填平一条河。」贾法尔抱着空匣子，「现在我才知道，河是会干的。」 # speaker:jafar
    - "batu":
        「军饷没了。」巴图把头盔扣在桌上，「我的兵，今天吃的是我的马。」 # speaker:batu
    - "orion":
        「神殿的金灯台……都押出去了。」奥利安望着空荡荡的祭坛，「诸神会原谅一个欠债的祭司吗？」 # speaker:orion
    - "kyle":
        「王冠是租来的。」凯尔转着手上的假宝石戒指，「等我登基，第一件事就是把债主全砍了。」 # speaker:kyle
    - "layla":
        「家族的地契，最后一张。」蕾拉把它折成一只纸鹤，「祖先要是看见，会从墓里坐起来。」 # speaker:layla
    - "turan":
        「我不懂金子。」图兰盯着自己空空的钱袋，「我只懂，欠了的，要还。」 # speaker:turan
    - "mihr":
        「我把琴也押了。」米赫空着手比划了一下弹琴的姿势，「现在我只能弹空气，空气不收钱。」 # speaker:mihr
    }
}
{ w != "" and w != t:
    {name_of(w)}的人已经开始打听：{name_of(t)}还欠谁多少，哪笔债可以低价收。
}
* [免去一半债务]
    你把借据撕了一半，扔进了火盆。{name_of(t)}看你的眼神，像看一个更可怕的债主。 # bonus:{t}:10
    { w != "" and w != t:
        这份慷慨在{name_of(w)}眼里，像是收买。 # hint:{w}:他怀疑你在用金子收买{name_of(t)}
    }
* [把借据转卖出去]
    借据在三个人手里转了一圈，最后连利息都长出了利息。 # bonus:{t}:-8
    { w != "" and w != t:
        买下借据的，正是{name_of(w)}。 # bonus:{w}:10 # hint:{w}:他手里握着{name_of(t)}的借据
    }
* [把收来的金子献给苏丹]
    苏丹拿金币打水漂，在池子里漂了九下。他说今天心情很好。 # wrath:-1 # hint:{t}:他亲眼看着自己的金子沉进了苏丹的池底
- -> END

// ═══════════════════════ 优先级 3：苏丹的召见 ═══════════════════════

=== summons ===
~ temp t = last_target
{ wrath:
- 0: -> summons_light
- 1: -> summons_mid
}
-> summons_heavy

=== summons_light ===
~ temp t = last_target
~ temp card = card_name()
苏丹的叹息 # title:苏丹的叹息
天刚亮，一个小宦官捧着一只金鸟笼来敲门。笼里没有鸟，只有一张字条：「朕昨夜很无聊。」
你知道，苏丹指的是你在{name_of(t)}那里落空的那场「{card}」。
{ alive(t):
    {name_of(t)}正好从回廊那头走来，冲你微微一笑，像在看一个刚摔了跤的杂耍艺人。
}
宦官补了一句：「陛下说，无聊的人，养着也无聊。」
* [伏地叩谢圣恩]
    你对着空鸟笼磕了三个头。宦官很满意，回去复命时添油加醋地夸了你。 # hint:{t}:苏丹在看你，今夜别再失手
* [把罪责推给{name_of(t)}]
    你说是{name_of(t)}耍了花招。宦官记下了，{name_of(t)}也很快就知道了。 # bonus:{t}:-8 # hint:{t}:他知道你在苏丹面前咬了他一口
* [在鸟笼里放一只金夜莺]
    苏丹喜欢那只会唱歌的金鸟，可你的金库瘦了一圈。 # bonus:{t}:-5
- -> END

=== summons_mid ===
~ temp t = last_target
~ temp card = card_name()
金笼召见 # title:金笼召见
你被领进御花园的金笼里——不是比喻，苏丹真的让人把你关进了孔雀笼，与三只孔雀共进早餐。
苏丹在笼外剥葡萄：「昨夜那场「{card}」，你输给了{name_of(t)}。朕养的孔雀都不会输两次。」
{ alive(t):
    {name_of(t)}也被召来作陪，正隔着笼子与你对视，眼里是藏不住的快意。
}
孔雀啄了你的手背一下，苏丹笑出了眼泪。
* [学孔雀开屏逗苏丹笑]
    你张开袍袖转了三圈。苏丹笑得很开心，满朝都笑得很开心。 # wrath:-1 # bonus:{t}:-12 # hint:{t}:他看过你在笼子里学孔雀，再也不怕你了
* [请命今夜再战{name_of(t)}]
    苏丹把一颗葡萄弹进笼子：「好。今夜赢不了，你就留在笼子里。」 # bonus:{t}:10
* [静坐不语，与孔雀同食]
    你吃完了孔雀的谷子。苏丹觉得无趣，挥手放了你。 # hint:{t}:苏丹的耐心，只剩最后一根羽毛
- -> END

=== summons_heavy ===
~ temp t = last_target
~ temp card = card_name()
刽子手磨刀 # title:刽子手磨刀
你醒来时，窗外有人在磨刀。磨刀石的声音很有耐心，一下，又一下。
是宫廷刽子手。他说他只是路过，顺便试试你家的磨刀石。
苏丹的口谕随后送到：「昨夜的「{card}」又败给了{name_of(t)}。宠臣的脑袋，朕再借你一晚。」
{ alive(t):
    {name_of(t)}派人送来一篮无花果，附言：「给明天就用不上嘴的人。」
}
* [献出全部田产赎罪]
    契书一张张送进宫里，你的宅子空得能听见回声。 # wrath:-1 # bonus:{t}:-15 # hint:{t}:你已经一无所有，他闻得到你的绝望
* [请刽子手喝一杯茶]
    刽子手喝了茶，夸了你的磨刀石，然后告诉你苏丹最近爱听什么。 # bonus:{t}:6
* [立誓今夜必成]
    你对着磨刀声发了誓。刽子手点点头，把刀又磨快了一分。 # bonus:{t}:15 # hint:{t}:今夜若再败，城门上就挂你的头
-
刽子手走前回头问：「大人，您喜欢哪种木头的棺材？」
* [楠木，要最贵的]
    他记下了，说楠木要提前订。 # hint:{t}:刽子手已经替你订了楠木
* [我不需要棺材]
    他笑了，说每个人都这么讲。
- -> END

=== function card_name() ===
{ last_card:
- "kill": ~ return "杀戮"
- "lust": ~ return "纵欲"
- "luxury": ~ return "奢靡"
- "conquer": ~ return "征服"
}
~ return "游戏"

// ═══════════════════════ 其余：宫廷日常 ═══════════════════════

// 用 day 做步进（3 与 7 互质），再用 shuffle 抖动 0~2，
// 保证相邻两天抽到的场景序号不同；同一实例内再用 visit count 去重。
=== court_pick ===
~ temp jitter = 0
{shuffle:
    -
        ~ jitter = 0
    -
        ~ jitter = 1
    -
        ~ jitter = 2
}
~ temp idx = (day * 3 + jitter) mod 7
~ temp n = 0
~ temp strict = true
- (scan)
{ scene_ok(idx + 1, strict):
    -> go_scene(idx + 1)
}
~ idx = (idx + 1) mod 7
~ n = n + 1
{ n < 7:
    -> scan
}
{ strict:
    ~ strict = false
    ~ n = 0
    -> scan
}
-> royal_hunt

=== function scene_ok(k, strict) ===
~ temp seen = 0
~ temp ok = true
{ k:
- 1:
    ~ seen = READ_COUNT(-> bazaar)
- 2:
    ~ seen = READ_COUNT(-> temple)
- 3:
    ~ seen = READ_COUNT(-> mihr_auction)
    ~ ok = alive("mihr")
- 4:
    ~ seen = READ_COUNT(-> royal_hunt)
- 5:
    ~ seen = READ_COUNT(-> envoy)
- 6:
    ~ seen = READ_COUNT(-> harem_cat)
    ~ ok = alive("selena")
- 7:
    ~ seen = READ_COUNT(-> drill_ground)
    ~ ok = alive("batu") or alive("turan")
}
{ strict and seen > 0:
    ~ return false
}
~ return ok

=== go_scene(k) ===
{ k:
- 1: -> bazaar
- 2: -> temple
- 3: -> mihr_auction
- 4: -> royal_hunt
- 5: -> envoy
- 6: -> harem_cat
- 7: -> drill_ground
}
-> royal_hunt

=== bazaar ===
~ temp r = random_alive("")
羊骨占卜 # title:羊骨占卜
香料街尽头，盲眼老妪用一块烤得焦黑的羊肩骨替人算命。一次三个铜板，算死期另加一个。
她摸了摸你的脸，又摸了摸羊骨上的裂纹：「你会死在一个人的怀里。」
「谁的？」你问。老妪伸出手：「再加一个铜板。」
{ alive_count <= 5:
    她又补了一句：「这城里的骨头，最近不够用了。」
}
* [加一个铜板]
    老妪收了钱，说出了一个名字：{name_of(r)}。然后又收了一个铜板，说她是瞎猜的。 # hint:{r}:羊骨上的裂纹，指向了这个人
* [掀翻她的摊子]
    羊骨碎了一地，拼出一个字：「怒」。老妪说，这块骨头是苏丹御膳房送来的。 # wrath:+1 # bonus:{r}:15
* { alive("kyle") } [问她苏丹的寿数]
    老妪的手一抖，收摊就跑。黄昏前，这句话已经传进了凯尔的耳朵。 # bonus:kyle:15 # hint:kyle:他听说你打听过父王的寿数
- -> END

=== temple ===
圣火变绿 # title:圣火变绿
一夜之间，星火神殿的圣火烧成了孔雀绿。信众跪满了台阶，有人说是神谕，有人说是末日。
{ alive("orion"):
    奥利安站在火前，袍角被映得像一汪毒水。他没有看火，在看你。
    「圣火只在罪人靠近时变色。」他说，「宠臣大人，你今天来得很早。」 # speaker:orion
- else:
    新任的小祭司把奥利安留下的经卷一页页喂进火里，火更绿了。他吓得把剩下的也扔了进去。
}
厨房的老厨娘在人群后面嘀咕：昨天她把一锅长了铜绿的旧锅底倒进了火盆。
* { alive("orion") } [捐一盏金灯台]
    奥利安收下了灯台，第一次对你点了点头。 # bonus:orion:10 # hint:orion:他开始相信你是被神选中的人
* [说出铜锅的真相]
    人群哄笑着散了。神殿当月的香火钱少了一半。
    { alive("orion"):
        奥利安一言不发，把那口铜锅挂在了神殿门口。 # bonus:orion:-10 # hint:orion:你嘲笑过神迹，他不会忘
    - else:
        苏丹听说后大笑，赏了老厨娘一口新锅。 # wrath:-1
    }
* [宣称神谕在赞美苏丹]
    你当众宣布：绿色是苏丹头巾的颜色。苏丹很高兴，当天就换了绿头巾。 # wrath:-1
    { alive("orion"):
        奥利安当场折断了祭杖。 # bonus:orion:-12
    - else:
        信众开始往神殿里扔绿头巾。 # hint:{random_alive("")}:他觉得你会为了讨好苏丹出卖诸神
    }
- -> END

=== mihr_auction ===
~ temp s = random_alive("mihr")
地窖拍卖会 # title:地窖拍卖会
酒馆地窖里点着三根蜡烛，米赫抱着乌德琴坐在酒桶上，像个落魄的苏丹。
「今天只拍三条消息。」他拨了一下琴弦，「第一条，关于{name_of(s)}。起价一袋金子，或者一个更好的秘密。」 # speaker:mihr
旁边一位蒙面的买家举起了手。你认得那双靴子——是苏丹近卫的靴子。
「第二条，」米赫冲你笑，「关于是谁在买你的消息。」 # speaker:mihr
* [买下{name_of(s)}的秘密]
    米赫把纸条折成小船递给你。上面写的东西，足够让{name_of(s)}在宴上失态。 # bonus:{s}:15 # hint:mihr:他把卖给你的东西，也卖给了别人
* [买下第二条消息]
    纸条上只有一行字：「近卫长每晚向苏丹汇报你的晚餐。」你从此吃饭都很体面。 # wrath:-1 # bonus:mihr:-10
* [威胁要割他的舌头]
    「割了舌头，我还有手指。」米赫笑着换了一根琴弦——钢丝的。 # bonus:mihr:10 # hint:mihr:他的新琴弦是钢丝做的，小心喉咙
-
米赫收起琴，低声问：「第三条要不要听？免费的。」
* [听]
    「你家的厨子，昨天也来过这里。」他说完就吹灭了蜡烛。 # hint:mihr:他连你厨子的秘密都有
* [不听]
    「明智。」米赫说，「免费的东西最贵。」
- -> END

=== royal_hunt ===
孔雀与头巾 # title:孔雀与头巾
苏丹的狩猎队在御苑里追了一早上，终于射中了一只白孔雀——后来发现，那是一个侍从的白头巾。
侍从还活着，只是头巾没了，头皮也少了一块。满朝文武一齐喝彩，喝彩声惊飞了真正的孔雀。
{ alive("kyle"):
    「父王的箭法越来越准了。」凯尔在你身边低声说，「再过几年，就能射中自己的脚。」 # speaker:kyle
}
{ kills_total >= 2:
    苏丹回头冲你喊：「宠臣！朕射一个，你昨夜杀一个，咱们谁更准？」
}
* [第一个高声喝彩]
    ~ temp r = random_alive("")
    你的喝彩声最响。苏丹赏了你那块带血的头巾，群臣看你的眼神都变了。 # wrath:-1 # bonus:{r}:-8
* [替那个侍从求情]
    ~ temp r2 = random_alive("")
    苏丹眯起眼睛看了你很久。宫里却有人悄悄记下了你的好心。 # wrath:+1 # bonus:{r2}:15
* { alive("kyle") } [回应凯尔的玩笑]
    你笑了，凯尔也笑了。你们是全场唯二没在喝彩的人。 # bonus:kyle:10 # hint:kyle:他记得你在猎场上和他一起笑过父王
* { not alive("kyle") } [默默替侍从捡回头巾]
    那块头巾被你收进了袖子里。没有人看见，除了那个侍从。
- -> END

=== envoy ===
会说话的铜鸟 # title:会说话的铜鸟
拂菻国的使节来了，献上一只会说话的铜鸟。铜鸟张口说了一句「苏丹万岁」，满朝欢腾。
接着它又说了第二句：「宰相偷钱。」满朝死寂。
{ alive("jafar"):
    「机关坏了。」贾法尔笑眯眯地把铜鸟抱了起来，「拂菻的工匠，向来手艺粗糙。」 # speaker:jafar
- else:
    贾法尔已经不在了。有人说，这只铜鸟是来晚了一步。
}
苏丹看看铜鸟，又看看你：「宠臣，你说它说的是真话吗？」
* [说铜鸟所言属实]
    { alive("jafar"):
        苏丹大笑，下令把铜鸟供进国库，替他看账。 # wrath:-1 # bonus:jafar:-12 # hint:jafar:他在朝堂上被你和一只铜鸟出卖了
    - else:
        苏丹叹气：「可惜死人没法抄两次家。」 # wrath:-1 # hint:{random_alive("")}:他觉得你连死人都要再踩一脚
    }
* { alive("jafar") } [说铜鸟机关失灵]
    贾法尔当晚就送来一匣金子，匣底压着一根铜鸟的羽毛。 # bonus:jafar:12 # hint:jafar:他欠你一句谎话，他记着
* [教铜鸟说点新词]
    ~ temp r = random_alive("")
    你教它说「{name_of(r)}」。第二天，全宫的人都在猜这名字是什么意思。 # hint:{r}:铜鸟每天都在喊他的名字，他寝食难安
- -> END

=== harem_cat ===
御猫之丧 # title:御猫之丧
苏丹最宠爱的白猫「月亮」死了，死在塞琳娜的果盘旁边，嘴里还叼着半颗糖渍杏。
后宫宣布服丧四十天。月亮的葬仪规格比上一位宰相还高，棺材是金丝楠木的，比一些将军的还长。
「它是自己贪吃。」塞琳娜摇着扇子，眼皮都不抬，「这宫里，贪吃的都活不长。」 # speaker:selena
{ alive("orion"):
    奥利安拒绝为一只猫诵经，于是苏丹罚他为猫诵三遍。
}
* [替塞琳娜作证]
    你说亲眼看见月亮自己跳上了果盘。塞琳娜的扇子停了一瞬。 # bonus:selena:12
    { alive("kyle"):
        凯尔听说你在帮她，若有所思。 # hint:kyle:你在猫案上替塞琳娜说了话，他起了疑
    }
* [暗示杏子里有毒]
    苏丹下令后宫换掉所有果盘，塞琳娜被罚了三个月的胭脂钱。 # wrath:-1 # bonus:selena:-12 # hint:selena:她知道是谁在猫的灵前咬了她
* [提议追封御猫为郡主]
    ~ temp r = random_alive("selena")
    苏丹大喜，当场封月亮为「银月郡主」，又封你为郡主守陵人。满朝笑了一整天。 # wrath:-1 # bonus:{r}:-10 # bonus:selena:6
- -> END

=== drill_ground ===
独臂演武 # title:独臂演武
校场上尘土飞扬。苏丹派来的监军是一只鹦鹉，站在旗杆上，学谁说话都像在骂人。
{ alive("batu"):
    巴图用一只手拉开了两石的硬弓，箭穿过了靶心，也穿过了靶后那面宰相府送来的锦旗。
    「一只手，也够了。」巴图头也不回，「宠臣大人，你来看热闹，还是来挨箭？」 # speaker:batu
}
{ alive("turan"):
    图兰在一旁擦刀，擦得很慢，像在等什么人走近。
    「将军的箭，从来不射空靶。」 # speaker:turan
- else:
    图兰常坐的那块石头空着，上面放着一把没人敢碰的刀。
}
鹦鹉在旗杆上尖叫：「断臂！断臂！」没人知道是谁教的。
* [下场比试一箭]
    你的箭射偏了，钉在鹦鹉脚下。鹦鹉骂了你一上午。
    { alive("batu"):
        巴图大笑，拍了拍你的肩。 # bonus:batu:10
    }
    { alive("turan"):
        图兰没笑。他捡起你那支箭，掂了掂分量。 # hint:turan:他掂过你的箭，知道你的手有多稳
    }
* [送将军一副金臂]
    金臂很漂亮，镶满了绿松石，但重得抬不起来。 # wrath:-1
    { alive("batu"):
        巴图把金臂挂在了马厩门口，当拴马桩。 # bonus:batu:-10 # hint:batu:你送的金臂，是他眼里最大的羞辱
    - else:
        图兰把金臂扔进了井里。 # bonus:turan:-10
    }
* [教鹦鹉换一句话]
    你教了它一下午，它终于学会了新词：「苏丹！苏丹！」苏丹很高兴。
    { alive("turan"):
        可它还记得旧词。图兰盯着你。 # hint:turan:他怀疑那句断臂就是你教的
    - else:
        巴图听说后，把鹦鹉送回了御苑。 # bonus:batu:5
    }
- -> END
