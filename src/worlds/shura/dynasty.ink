// ═══════════════════════════════════════════════════════════
//  《修羅の宴》破晓幕间
//  入口：ChoosePathString("dawn")
//  标签：# title:场景名  # speaker:角色id
//        # wrath:±1  # bonus:角色id:整数  # hint:角色id:文本
//  大殿不在八人之中，他的话一律写作旁白，不带 speaker。
// ═══════════════════════════════════════════════════════════

VAR day = 2
VAR wrath = 0
VAR alive_count = 8
VAR kills_total = 0
VAR st_asagiri = "normal"
VAR st_shuzen = "normal"
VAR st_hyoe = "normal"
VAR st_kukaku = "normal"
VAR st_hayato = "normal"
VAR st_sayo = "normal"
VAR st_inumaru = "normal"
VAR st_tsukiya = "normal"
VAR last_target = "hyoe"
VAR last_card = "kill"
VAR last_success = true
VAR last_method = "正道"

// ───────────────────────── 工具函数 ─────────────────────────

=== function name_of(id) ===
{ id:
- "asagiri": ~ return "朝雾"
- "shuzen": ~ return "堀江主膳"
- "hyoe": ~ return "雾岛兵卫"
- "kukaku": ~ return "空觉"
- "hayato": ~ return "鬼柳隼人"
- "sayo": ~ return "小夜"
- "inumaru": ~ return "犬丸"
- "tsukiya": ~ return "月弥"
}
~ return "某人"

// 第三人称代词
=== function ta(id) ===
{ id == "asagiri" or id == "sayo":
    ~ return "她"
}
~ return "他"

=== function status_of(id) ===
{ id:
- "asagiri": ~ return st_asagiri
- "shuzen": ~ return st_shuzen
- "hyoe": ~ return st_hyoe
- "kukaku": ~ return st_kukaku
- "hayato": ~ return st_hayato
- "sayo": ~ return st_sayo
- "inumaru": ~ return st_inumaru
- "tsukiya": ~ return st_tsukiya
}
~ return "dead"

=== function alive(id) ===
~ return status_of(id) != "dead"

=== function id_of(n) ===
{ n:
- 1: ~ return "asagiri"
- 2: ~ return "shuzen"
- 3: ~ return "hyoe"
- 4: ~ return "kukaku"
- 5: ~ return "hayato"
- 6: ~ return "sayo"
- 7: ~ return "inumaru"
- 8: ~ return "tsukiya"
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

// 随机找一个活着的人（排除 except），找不到返回 ""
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

// 昨夜之事最在意的人：情人、配偶、主君、仇敌……死了就往下找
=== function watcher_of(t) ===
~ temp a = ""
~ temp b = ""
{ t:
- "asagiri":
    ~ a = "hayato"
    ~ b = "kukaku"
- "shuzen":
    ~ a = "tsukiya"
    ~ b = "hyoe"
- "hyoe":
    ~ a = "sayo"
    ~ b = "inumaru"
- "kukaku":
    ~ a = "hayato"
    ~ b = "asagiri"
- "hayato":
    ~ a = "asagiri"
    ~ b = "shuzen"
- "sayo":
    ~ a = "hyoe"
    ~ b = "inumaru"
- "inumaru":
    ~ a = "hyoe"
    ~ b = "sayo"
- "tsukiya":
    ~ a = "shuzen"
    ~ b = "hayato"
}
{ a != "" and alive(a):
    ~ return a
}
{ b != "" and alive(b):
    ~ return b
}
~ return random_alive(t)

=== function card_name() ===
{ last_card:
- "kill": ~ return "杀戮"
- "lust": ~ return "纵欲"
- "luxury": ~ return "奢靡"
- "conquer": ~ return "征服"
}
~ return "宴局"

// ───────────────────────── 入口 ─────────────────────────

=== dawn ===
// 非流血之夜有四成概率改播城下日常
{ not (last_success and last_card == "kill") and RANDOM(1, 10) <= 4:
    -> town_pick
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
-> town_pick

=== kill_branch ===
{ last_target:
- "hyoe":
    { alive("sayo") or alive("inumaru"):
        -> funeral_hyoe
    }
- "sayo":
    { alive("hyoe"):
        -> funeral_sayo
    }
- "asagiri":
    { alive("hayato"):
        -> funeral_asagiri
    }
- "hayato":
    { alive("asagiri") or alive("kukaku"):
        -> funeral_hayato
    }
- "shuzen":
    { alive("tsukiya") or alive("hayato"):
        -> funeral_shuzen
    }
}
-> white_cloth

=== desire_branch ===
{ last_card:
- "lust": -> rumor_lust
- "conquer": -> shame_conquer
- "luxury": -> silver_luxury
}
-> town_pick

// ═══════════════════════ 优先级 1：葬仪与复仇 ═══════════════════════

=== funeral_hyoe ===
断枪 # title:断枪
天未亮，雾岛屋敷的门前已张起黑白相间的鲸幕。晨风一吹，幕布鼓起又塌下，像一个人在里头喘最后一口气。
兵卫那杆十文字枪横在灵前，枪柄从中折断。验尸的人说，断口是他自己用膝盖磕断的——他到死都不肯让别人拿走它。
{ last_method != "正道":
    町人们说侍大将死于「{last_method}」。说到这四个字，茶屋的老板娘便把帘子放了下来。
}
{ alive("sayo"):
    小夜一身白无垢跪在枕边，那是她出嫁时穿的那一件。袖口里，怀剑的柄露出一寸。
    「夫君说过，死后要埋在长筱川边，和他的左臂葬在一处。」她没有回头，「大人昨夜，也替他这样想过么？」 # speaker:sayo
}
{ alive("inumaru"):
    犬丸跪在廊下，第一次解下了额上的钵卷，叠得方方正正，搁在膝前。所有人都知道那是什么意思：追腹。
    「主人用一袋糙米买了我。」他低声道，「这条命，还剩半袋。」 # speaker:inumaru
}
* { alive("sayo") } [按住夫人袖中怀剑]
    你按住她的手腕。她的手很冷，冷得像椿花上的霜。许久，她松开了。 # bonus:sayo:12
    { alive("inumaru"):
        犬丸看见了，把钵卷重新系回额上。 # hint:inumaru:你按住了主母的怀剑，他的刀便为你缓一缓
    }
* { alive("inumaru") } [劝犬丸莫要追腹]
    「主公禁追腹。」你说。这是谎话。犬丸看了你很久，把短刀收回了鞘里。 # bonus:inumaru:10
    { alive("sayo"):
        小夜在帘后轻声道：「大人连别人的死，都要拦着。」 # hint:sayo:她看穿了你的好意，白无垢下藏着怀剑
    }
* [将兵卫的军配献给大殿]
    大殿把那柄军配摇了摇，说「风很凉快」，从此夏天拿它扇风。 # wrath:-1
    { alive("sayo"):
        小夜听说亡夫的军配成了团扇，把他的铠甲擦了一整夜。 # bonus:sayo:-10
    }
    { alive("inumaru"):
        犬丸在屋敷门外坐到天明，落了满身的樱。 # bonus:inumaru:-10 # hint:inumaru:军配被献上那日，他记住了你的家纹
    }
- -> END

=== funeral_sayo ===
椿落 # title:椿落
雾岛屋敷静得像一座空营。小夜的怀剑搁在白木三方上，刀鞘上缠着她娘家的家纹，那个家纹如今世上只剩这一枚。
椿花是整朵整朵落的，不像樱那样一瓣一瓣地散。武士们向来嫌它不吉，像人头落地。今晨庭中的椿，一夜落尽了。
{ last_method != "正道":
    城下传说夫人是「{last_method}」没的。小夜娘家的旧臣听了，在辻上当街折断了自己的刀。
}
兵卫坐在缘侧，用仅剩的右手给自己斟酒，斟一杯，洒一半。
「她嫁我那年，娘家只剩一把怀剑和一只空箱子。」他把酒盏捏得粉碎，「箱子还在，人没了。」 # speaker:hyoe
{ alive("inumaru"):
    犬丸跪在主人身后，像一块还没刻字的墓石。
}
「你是主公的近侍，什么都看得见。」兵卫抬起眼，眼白里全是血丝，「告诉我，是谁。」 # speaker:hyoe
* { alive("shuzen") } [低声说出主膳之名]
    兵卫什么也没说，起身去磨他的枪。磨了一个时辰，枪尖上映出他自己的脸。 # bonus:hyoe:15 # hint:shuzen:兵卫磨了一夜的枪，堀江屋敷添了三班足轻
* [陪侍大将饮尽这一樽]
    你们喝到太鼓敲过三更。他醉倒前攥着你的手腕喊「小夜」，你没有挣开。 # bonus:hyoe:8
    { alive("inumaru"):
        犬丸替你们盖上羽织，又把主人的枪挪远了一尺。 # hint:inumaru:他挪开了主人的枪，却没挪开盯你的眼
    }
* [请大殿追赠夫人法号]
    法号很快赐下，牌位上却把「小夜」写成了「小代」。大殿说，反正念起来一样。 # wrath:-1 # bonus:hyoe:-12 # hint:hyoe:那块写错字的牌位，他亲手劈成了柴
- -> END

=== funeral_asagiri ===
冰椿 # title:冰椿
侧室朝雾御前殁了。奥向照例把她的打褂、发簪与三十六只莳绘香盒分给了下一位，分得比遗言宣读还快。
{ last_method != "正道":
    奥女中们私下嚼舌，说御前是「{last_method}」没的，死时发间还簪着一朵血红的椿。
}
隼人不能为她服丧。他只能站在二之丸的橹下，对着一株冬椿看了一整个早晨。
「她最后一回见我，骂我是条喂不熟的狼。」他笑了一下，比哭还难看，「骂得真准。」 # speaker:hayato
{ alive("kukaku"):
    空觉从回廊下走过，念珠擦过隼人的袖口，脚步未停。
    「蛇死了，蜕下的皮还缠着人。若殿，抖一抖袖子。」 # speaker:kukaku
}
* [折一枝椿花给他]
    隼人接过椿花，一瓣一瓣揉碎在掌心。「你是来赔罪，还是来看笑话？」 # bonus:hayato:8 # hint:hayato:那枝揉碎的椿，他夹进了兵法书里
* [密报大殿若殿失态]
    大殿听罢只道「这孩子随我，长情」，赏你一盒京都的干果子。 # wrath:-1 # bonus:hayato:-12 # hint:hayato:他知道是谁把那个早晨卖给了父亲
* { alive("kukaku") } [请住持为御前诵经]
    空觉冷冷道：「蛇不度。」可当夜菩提寺的本堂里多点了一盏灯，不知为谁。 # bonus:kukaku:8
    隼人听说后，远远朝你点了点头。 # bonus:hayato:5
- -> END

=== funeral_hayato ===
狼牙 # title:狼牙
次男的棺从月隐城的搦手门抬出。大殿没有临丧，只遣使番传了一句：「侍女所生，不必吹法螺。」
{ last_method != "正道":
    城下的讲谈师已把此事编成新段子，题目就叫「{last_method}」，一场两文钱，座无虚席。
}
{ alive("asagiri"):
    朝雾不能为他穿白，便在奥向的茶室里砸了一整架乐烧茶碗，砸完又命人照原样买回来，再砸一遍。
    「大人来得巧。」她赤足踩在碎陶上，笑得像雪里开的椿，「替妾身数数，碎了几只？」 # speaker:asagiri
}
{ alive("kukaku"):
    空觉在本堂为他诵了一夜经。天亮时，这位过午不食四十年的老僧，第一次在日落后讨了一碗粥。
    「我教他读《孙子》。」他低声道，「没教他读人心。」 # speaker:kukaku
}
* { alive("asagiri") } [替御前拾净碎陶]
    你跪下去一片一片地捡，手指划破了三道。朝雾看着你的血，忽然不笑了。 # bonus:asagiri:12
    { alive("kukaku"):
        空觉听闻此事，在佛前多摇了一签。 # hint:kukaku:他疑你与那条蛇合谋，害死了隼人
    }
* { alive("kukaku") } [陪住持诵完这夜经]
    线香燃尽时，空觉把隼人少时抄的一卷《心经》塞进了你手里。 # bonus:kukaku:12
    { alive("asagiri"):
        朝雾在天守的窗后看见了，咬断了一缕青丝。 # hint:asagiri:她认定你投了那个秃驴
    }
* [奏请追赠若殿官位]
    大殿想了想，追赠隼人一个「恭顺」的法号。满城都夸你善体上意，没人敢笑那个「顺」字。 # wrath:-1
    { alive("asagiri"):
        朝雾把追赠的文书剪成了一对窗花，贴在障子上。 # bonus:asagiri:-10
    }
    { alive("kukaku"):
        空觉说：死人要法号做什么，是活人要台阶。 # bonus:kukaku:-10
    }
- -> END

=== funeral_shuzen ===
米仓开封 # title:米仓开封
天还没亮，堀江屋敷已贴上了勘定方的封条。查抄的足轻在土仓里挖出一整面金板砌的墙，墙缝里塞着二十年的假账，连蠹虫都吃胖了。
主膳那把黑檀算盘抬出来时散了架，算珠滚了一院子，满府下人趴在霜地里抢。
{ last_method != "正道":
    目付们说，家老是「{last_method}」去的。说完便低头记账——记的是自己告发过他几回。
}
{ alive("tsukiya"):
    月弥倚着堀江屋敷门前的石灯笼，手里转着一张小面，冲你歪了歪头。
    「老东家去了，他的秘密可还活着，正满城找新东家。大人，出个价？」 # speaker:tsukiya
}
{ alive("hayato"):
    街角停着一顶黑漆驾笼，帘子掀了一角又放下。替他筹措军资的那把算盘散了，家督之位一下子远了三百里。
    「主膳欠我一句承诺。」帘后的声音很轻，「这笔账，如今该向谁讨？」 # speaker:hayato
}
* { alive("tsukiya") } [买下主膳的私账]
    月弥把账簿塞进你袖中，指尖顺势在你腕上一勾。「买卖愉快。大人买过它这件事，我也会卖。」 # bonus:tsukiya:10
    { alive("hayato"):
        黄昏前，这消息已进了若殿的屋敷。 # hint:hayato:他听说主膳的私账落进了你袖中
    }
* { alive("hayato") } [许诺补上若殿亏空]
    帘子后传来一声轻笑：「好。从今日起，大人就是我的算盘。」 # bonus:hayato:12 # hint:hayato:你许过的金子，他一枚一枚记着
* [将查抄目录献给大殿]
    大殿翻到第三页笑出了声，翻到第九页睡着了，目录盖在脸上，像一床薄被。 # wrath:-1
    { alive("tsukiya"):
        月弥在目录「能乐师」一栏里看见了自己的名字，作价三十贯。 # bonus:tsukiya:-10 # hint:tsukiya:他在查抄目录上看见了自己的身价
    }
    { alive("hayato"):
        目录上有一行被朱笔圈了出来：「若殿处，岁金八百两。」 # bonus:hayato:-12
    }
- -> END

=== white_cloth ===
白布与流言 # title:白布与流言
天亮前，有人从城中的古井里打上来一匹白布，湿漉漉的，沉得像一截人。不到午时，月隐城上上下下都知道了{name_of(last_target)}的死讯。
{ last_method != "正道":
    流言说那是「{last_method}」。城里的流言，向来比检尸役的文书准。
}
{ alive("tsukiya"):
    月弥在能舞台上排《隅田川》，唱到亡儿那一段，顺口改了两句：「白布三尺裹春愁，一夜东风到墓头——」
    「大人别瞪我。死人不给赏钱，活人才给。」 # speaker:tsukiya
- else:
    能舞台上没了谣曲声，只剩几声乌鸦。下人把{name_of(last_target)}的遗物收进桐箱，牌位比人还安静。
}
{ kills_total >= 3:
    这已是第{kills_total}个了。台所开始按人头减米，省下的米糠，拿去糊了白纸灯。
}
* [为亡者通夜守灵]
    ~ temp w = random_alive(last_target)
    你在牌位前坐到鸡鸣，樱落了满肩。
    { w != "":
        {name_of(w)}隔着障子看见你的影子，说你哭了。 # bonus:{w}:8
    }
* [买通讲谈师改词]
    ~ temp w2 = random_alive(last_target)
    第二天，讲谈师把凶手改成了一只成了精的狸猫。听客不信，却都笑了。
    { w2 != "":
        只有{name_of(w2)}没笑。 # hint:{w2}:有人花钱改了讲谈的词，{ta(w2)}知道是谁
    }
* [向大殿复命领赏]
    ~ temp w3 = random_alive(last_target)
    大殿赏你一匹绢，颜色恰好是白的。 # wrath:-1
    { w3 != "":
        {name_of(w3)}看见你抱着白绢出了大手门，脸色比绢还白。 # bonus:{w3}:-10
    }
- -> END

// ═══════════════════════ 优先级 2：欲望的余波 ═══════════════════════

=== rumor_lust ===
~ temp t = last_target
~ temp w = watcher_of(t)
障子之影 # title:障子之影
天还没亮，井户端的下女们已经嚼开了：昨夜{name_of(t)}房里的纸灯，是谁吹灭的；障子上那两道影子，又是何时并成了一道。
{ last_method != "正道":
    她们还说，用的是「{last_method}」的法子——说到此处便压低了嗓子，你推我搡地笑作一团。
}
{ alive(t):
    { t:
    - "asagiri":
        「大人昨夜的手，比大殿的暖。」朝雾对镜点唇，「别得意，暖手炉妾身有十几个。」 # speaker:asagiri
    - "shuzen":
        「昨夜的账，老夫记下了。」主膳拨了一颗算珠，「本钱是一夜，利钱嘛……慢慢算。」 # speaker:shuzen
    - "hyoe":
        「……昨夜的事，忘了。」兵卫背过身去，独臂扶着廊柱，耳根红得像长筱川的落日。 # speaker:hyoe
    - "kukaku":
        「四十年。」空觉的念珠在抖，「四十年戒体，抵不过一盏酒、一截袖子。」 # speaker:kukaku
    - "hayato":
        「父亲的人，原来是这个滋味。」隼人支着下巴打量你，「和偷来的东西一样，格外香。」 # speaker:hayato
    - "sayo":
        「夫君若问起，我便说是捡的。」小夜把你昨夜落下的根付推回来，「大人最好也这么说。」 # speaker:sayo
    - "inumaru":
        犬丸一个字也没说。他把你昨夜遗落的印笼放进你掌心，转身就走，额上的钵卷系得比平日紧。
    - "tsukiya":
        「这一出我不卖。」月弥用扇子遮住半张脸，那半张脸比能面还白，「除非，有人出价比大人高。」 # speaker:tsukiya
    }
}
{ w != "" and w != t:
    {name_of(w)}在渡廊上与你擦肩而过，目光像一根在醋里泡过的针。
}
* [撒金子压住流言]
    你撒出去的金子，够井户端的婆子们闭嘴三天。第四天，她们改说别人了。 # bonus:{t}:10
    { w != "" and w != t:
        可金子封得住嘴，封不住眼。 # hint:{w}:{ta(w)}听说了{name_of(t)}与你那一夜的事
    }
* [任它烧，越旺越好]
    流言生了翅膀，钻进每一扇障子。{name_of(t)}一整日没敢出门。 # bonus:{t}:-6
    { w != "" and w != t:
        而{name_of(w)}从流言里，听出了别的门道。 # bonus:{w}:8
    }
* [说给大殿当个笑话]
    大殿笑得打翻了酒盏，说你比狂言师还逗。 # wrath:-1 # bonus:{t}:-12 # hint:{t}:{ta(t)}知道是你把那一夜说给了大殿听
- -> END

=== shame_conquer ===
~ temp t = last_target
~ temp w = watcher_of(t)
畳上跪痕 # title:畳上跪痕
一夜之间，满城都知道{name_of(t)}在你面前叩了头。洒扫的小姓走到大广间那张畳前都要绕道，仿佛额印还烙在上头。
{ last_method != "正道":
    都说你用了「{last_method}」。手段越脏，传得越快。
}
{ alive(t):
    { t:
    - "asagiri":
        朝雾对着铜镜敷了三遍白粉，仍盖不住眼角那一点红。「笑吧。等妾身翻过身来，叫你跪着笑。」 # speaker:asagiri
    - "shuzen":
        主膳拨着算盘，拨来拨去总差一颗珠子。「老夫跪了一次，便要从大人身上找补十次。这叫账。」 # speaker:shuzen
    - "hyoe":
        兵卫把空袖掖进腰带，掖了三回才掖住。「长筱川上我没跪过。昨夜那一下，就当还给鬼柳家的。」 # speaker:hyoe
    - "kukaku":
        「贫僧的戒体，裂了一道缝。」空觉闭着眼，「从缝里望出去，竟全是你。」 # speaker:kukaku
    - "hayato":
        「你叫鬼柳家的若殿跪了。」隼人笑得像在嚼碎瓷，「等我继了家督，把这一幕画成屏风，叫你天天跪着看。」 # speaker:hayato
    - "sayo":
        「我是武家的女儿。」小夜的白绢湿了一角，「武家的女儿，从前只跪佛坛。」 # speaker:sayo
    - "inumaru":
        「主人赎我那天，我跪过一次。」犬丸哑声道，「昨夜是第二次。不会有第三次。」 # speaker:inumaru
    - "tsukiya":
        「跪一跪又不掉肉。」月弥掸了掸袴上的灰，「只是我这膝盖从前只跪能舞台。大人记得替我拜一拜翁面。」 # speaker:tsukiya
    }
}
{ w != "" and w != t:
    {name_of(w)}听说了此事，整个早晨没动筷子。
}
* [私下扶起，替其遮羞]
    你在柱后伸出手。{name_of(t)}迟疑了许久，终究握住了。 # bonus:{t}:12
    { w != "" and w != t:
        这一幕偏被人瞧见了。 # hint:{w}:{ta(w)}看见你扶起了{name_of(t)}，猜不透你图什么
    }
* [评定时再提一句]
    你在评定之间轻描淡写提了一句，满座笑声像石子一样砸下去。 # bonus:{t}:-10 # hint:{t}:昨夜之辱，{ta(t)}发誓要你十倍奉还
    { w != "" and w != t:
        {name_of(w)}在人丛里看着你，头一回露出了惧色。 # bonus:{w}:10
    }
* [请大殿赐一副首枷]
    大殿拊掌称妙，首枷当天就送到了，枷上烙着你的家纹。 # wrath:-1 # bonus:{t}:-15
- -> END

=== silver_luxury ===
~ temp t = last_target
~ temp w = watcher_of(t)
土仓门前 # title:土仓门前
清晨，城下町的土仓门口排起了长队。有人认出队尾那个抱着桐箱的家仆，正是{name_of(t)}府上的人。
{ last_method != "正道":
    放高利贷的说，这笔账是「{last_method}」做出来的，利钱比盂兰盆的日头还毒。
}
{ alive(t):
    { t:
    - "asagiri":
        「妾身把大殿赐的珊瑚簪当了。」朝雾拨着空了一半的莳绘妆奁，「反正大殿也记不得赐过谁。」 # speaker:asagiri
    - "shuzen":
        主膳对着空了一半的金仓，把算盘打了九遍，九遍的数都不一样。「不对，金子不会自己长腿。」 # speaker:shuzen
    - "hyoe":
        「足轻欠饷三月了。」兵卫把拜领的太刀拍在柜台上，「当了，换米。」 # speaker:hyoe
    - "kukaku":
        空觉在山门口支了个签摊，一签十文。「持戒四十年，」他面无表情，「今日才知佛祖也要吃饭。」 # speaker:kukaku
    - "hayato":
        隼人把生母留下的唯一一支银簪押了。「记下来，」他对随从说，「哪家收的，来日烧哪家。」 # speaker:hayato
    - "sayo":
        「娘家最后一套嫁妆漆器，换了三斗米。」小夜把箱子的钥匙放在你面前，「祖宗若知道，要从墓里坐起来。」 # speaker:sayo
    - "inumaru":
        「刀卖了。」犬丸把一串永乐钱放在主人案上，攥得指节发白，「主人赎我用的，是一袋糙米。这刀，只值两袋。」 # speaker:inumaru
    - "tsukiya":
        「能面都当了。」月弥空着手比了个舞姿，「如今只能素面演，素面不收钱。」 # speaker:tsukiya
    }
}
{ w != "" and w != t:
    {name_of(w)}的人已经在打听：{name_of(t)}还欠谁多少，哪张借据能贱价收。
}
* [撕掉一半借据]
    你把借据撕了一半，丢进火钵。{name_of(t)}看你的眼神，像在看一个更可怕的债主。 # bonus:{t}:10
    { w != "" and w != t:
        这份慷慨落在{name_of(w)}眼里，像是收买。 # hint:{w}:{ta(w)}疑你在用金子收买{name_of(t)}
    }
* [把借据转手卖了]
    借据在三家土仓里转了一圈，利钱又生出了利钱。 # bonus:{t}:-8
    { w != "" and w != t:
        收下借据的，正是{name_of(w)}。 # bonus:{w}:10 # hint:{w}:{ta(w)}手里攥着{name_of(t)}的借据
    }
* [将所得献入御金藏]
    大殿拿金粒在护城河上打水漂，漂了九下，龙心大悦——不，是鬼心大悦。 # wrath:-1 # hint:{t}:{ta(t)}亲眼看着自己的金子沉进了护城河
- -> END

// ═══════════════════════ 优先级 3：大殿召见 ═══════════════════════

=== summons ===
{ wrath:
- 0: -> summons_light
- 1: -> summons_mid
}
-> summons_heavy

=== summons_light ===
~ temp t = last_target
~ temp card = card_name()
一碗茶渍饭 # title:一碗茶渍饭
天刚亮，一个小姓捧着黑漆膳来叩门。揭开碗盖，里头是一碗茶渍饭，和一张大殿手书：「昨夜，吃得不香。」
在京都，请客人吃茶渍饭的意思是：该走了。你明白，大殿说的是你在{name_of(t)}那里落了空的那场「{card}」。
{ alive(t):
    {name_of(t)}恰好从渡廊那头经过，朝你微微一笑，像在看一个刚从高跷上摔下来的猿乐艺人。
}
小姓临走补了一句：「主公说，茶泡饭凉了还能热，人凉了就难说了。」
* [当面吃净茶渍饭]
    你当着小姓的面，把一碗茶渍饭扒得干干净净。他回去复命，添油加醋夸你忠心。 # hint:{t}:大殿盯着这一局，今夜不能再输
* [将罪责推给{name_of(t)}]
    你说是{name_of(t)}使了阴招。小姓记下了，{name_of(t)}也很快知道了。 # bonus:{t}:-8 # hint:{t}:{ta(t)}知道你在大殿面前咬了{ta(t)}一口
* [回赠一盒鲷鱼刺身]
    大殿吃得很香，顺手把你府上的厨子也召进了城。从此你只能吃茶渍饭。 # wrath:-1 # bonus:{t}:-6
- -> END

=== summons_mid ===
~ temp t = last_target
~ temp card = card_name()
头上的扇 # title:头上的扇
你被领到马场。大殿骑在马上，要你头顶一柄金扇站在三十步外——他今日想练流镝马，不射靶，射扇。
第一箭擦着你的发髻过去，钉进了身后的竹垣：「昨夜那场「{card}」，你输给了{name_of(t)}。我的箭，可从不偏两回。」
{ alive(t):
    {name_of(t)}也被召来陪观，坐在桟敷上剥柿子，柿子皮一条一条扔到你脚边。
}
第三箭射落了金扇，也削掉了你半边发髻。大殿笑出了眼泪，满场的旗本跟着笑出了眼泪。
* [拾扇跪献，再请一箭]
    你双手捧扇跪下。大殿又射了一箭，这回射得很开心。 # wrath:-1 # bonus:{t}:-12 # hint:{t}:{ta(t)}看过你跪着捧扇，再也不怕你了
* [请命今夜再战{name_of(t)}]
    大殿把柿子核弹到你脸上：「好。今夜再输，你就来当一个月的扇架。」 # bonus:{t}:10
* [拢起断发，一言不发]
    你拢起断发，站得笔直。大殿觉得无趣，挥手叫你退下。 # hint:{t}:大殿的耐心，只剩最后一箭
- -> END

=== summons_heavy ===
~ temp t = last_target
~ temp card = card_name()
三方台 # title:三方台
你醒来时，居室的障子已被人拉开。榻榻米上铺着四方白布，白布正中摆着一座白木三方台，台上横一柄短刀，刀身用奉书纸裹了一半，露出的那一截映着晨光。
白布边角压着四块小石，免得被风吹起。一旁跪着一个你不认识的武士，膝前搁着一柄长刀，没有出鞘，也没有看你。
传令的老目付坐在门槛上剔牙：「主公说了，这是赐，不是赐死。东西先摆着，留个念想。」
「昨夜那场「{card}」，又败给了{name_of(t)}。主公原话：近侍的脑袋，暂且寄存在你脖子上。」
{ alive(t):
    {name_of(t)}遣人送来一盒羊羹，附笺四字：「苦后回甘。」
}
* [献出全部知行赎罪]
    知行状一张张送进天守，你的屋敷空得能听见回声。 # wrath:-1 # bonus:{t}:-15 # hint:{t}:你已一无所有，{ta(t)}闻得到你的惶恐
* [请老目付喝盏茶]
    老目付喝了茶，夸了你的茶碗，然后告诉你主公近来爱听什么。 # bonus:{t}:6
* [对着短刀立誓必成]
    你对着那柄短刀发了誓。老目付点点头，把三方台留下了。 # bonus:{t}:15 # hint:{t}:今夜若再败，大手门上便挂你的首级
-
老目付走前回头：「那位介错人，大人可要留他用饭？」
* [留下，饭要管饱]
    他记下了，说介错人吃饱了，手更稳。 # hint:{t}:介错人已在你府上住下了
* [请他回去]
    他笑了，说每个人都这么讲。介错人走了，白布和三方台留下了。
- -> END

// ═══════════════════════ 其余：城下日常 ═══════════════════════

// 用 day 做步进（3 与 7 互质），再用 shuffle 抖动 0~2，
// 相邻两天的序号差为 1~5，模 7 不为 0，故不会连续两天相同。
=== town_pick ===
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
-> teppo_burst

=== function scene_ok(k, strict) ===
~ temp seen = 0
~ temp ok = true
{ k:
- 1:
    ~ seen = READ_COUNT(-> tea_duel)
- 2:
    ~ seen = READ_COUNT(-> teppo_burst)
- 3:
    ~ seen = READ_COUNT(-> nanban_clock)
- 4:
    ~ seen = READ_COUNT(-> moon_waka)
    ~ ok = alive("asagiri")
- 5:
    ~ seen = READ_COUNT(-> horse_race)
- 6:
    ~ seen = READ_COUNT(-> tsujigiri)
    ~ ok = alive("inumaru")
- 7:
    ~ seen = READ_COUNT(-> noh_whim)
    ~ ok = alive("tsukiya")
}
{ strict and seen > 0:
    ~ return false
}
~ return ok

=== go_scene(k) ===
{ k:
- 1: -> tea_duel
- 2: -> teppo_burst
- 3: -> nanban_clock
- 4: -> moon_waka
- 5: -> horse_race
- 6: -> tsujigiri
- 7: -> noh_whim
}
-> teppo_burst

=== tea_duel ===
~ temp r = random_alive("")
斗茶 # title:斗茶
大殿今早在山里的草庵办斗茶：十碗茶，猜出产地，猜错一碗罚一杯——罚的不是酒，是茶。
已经有两位老臣喝到第三十碗，跪着出去，一路打嗝像在念经。
今日的彩头，是大殿那只名物茶入「残月」。据说它值一国，还据说上一个打碎它的小姓，如今在护城河底陪鲤鱼。
{ alive("shuzen"):
    「斗茶如算账。」主膳捻着胡须，面前的十碗他一口未喝，「老夫只看是谁沏的，便知道该答哪里。」 # speaker:shuzen
- else:
    主膳的座位空着，坐垫上还放着一把算盘。没人敢收，大殿说留着，「替他猜」。
}
* [一碗碗老实品]
    你连喝二十七碗，猜对了三碗。大殿夸你肠胃忠勇，赏你一只茶筅。 # wrath:-1
    { r != "":
        你在回城路上吐了一路。{name_of(r)}的驾笼恰好跟在后面。 # bonus:{r}:-8
    }
* { alive("shuzen") } [偷看主膳的答案]
    你照抄了主膳的答案，全中。主膳看了你一眼，把算盘拨回了原位。 # bonus:shuzen:10 # hint:shuzen:他知道你抄了他的答案，记作一笔人情债
* [故意全猜成宇治]
    十碗全猜宇治，猜中九碗。原来大殿只有宇治茶，那一碗是白开水。满座死寂，大殿大笑。 # wrath:+1
    { r != "":
        {name_of(r)}从此觉得你深不可测。 # bonus:{r}:12
    }
- -> END

=== teppo_burst ===
~ temp r = random_alive("")
炸膛 # title:炸膛
清晨的铁炮场上，大殿要试射堺港新到的南蛮式大筒。火绳点着之前，他命人在筒身上贴了一张符——空觉写的「必中」。
大筒炸了膛。铁片飞过三重橹，削掉了天守鯱瓦的一只尾巴。没人受伤，除了那只铜鯱。
{ alive("hyoe"):
    兵卫站在硝烟里一动不动，空袖被风吹得乱摆。他就是被这种东西打断了左臂。
    「铁炮不认主。」他低声道，「这话，大殿不爱听。」 # speaker:hyoe
- else:
    铁炮组头对着那只断尾的铜鯱发愣。若雾岛大人还在，第一个站出来骂人的就是他。
}
大殿掸了掸脸上的黑灰，宣布这是「吉兆」：鯱鱼断尾，敌城必破。还要有人去给鯱鱼写一篇祭文。
* [自请写祭文]
    你写了八百字《祭铜鯱文》，大殿读到「其尾虽断，其志犹翘」时潸然泪下。 # wrath:-1
    { r != "":
        满城都知道你给一只瓦片写了八百字。{name_of(r)}说，你没给昨夜的人写过一个字。 # bonus:{r}:-8
    }
* [查是谁装错了火药]
    你查到装药的足轻是个新来的，他说上头叫多装三成，「好听」。上头是谁，他不敢说。 # wrath:+1
    { r != "":
        你在名册上圈了一个名字，{name_of(r)}看见了。 # hint:{r}:你在查炸膛的事，{ta(r)}怕你查到自己头上
    }
* { alive("hyoe") } [请兵卫来管铁炮组]
    兵卫没有道谢，只派人送来一袋长筱川的砂石。 # bonus:hyoe:12 # hint:hyoe:你替他争来了铁炮组，他把你当了半个自己人
- -> END

=== nanban_clock ===
~ temp r = random_alive("")
南蛮时计 # title:南蛮时计
南蛮商人从堺港来，献上一座黄铜时计。它每到整点会弹出一个小人敲钟，小人戴着高帽，长着红胡子。
大殿看了一上午，对它的意思大为不满：「它凭什么告诉我现在几时？在月隐城，几时由我说了算。」
于是下令把时计拨慢三个时辰。从今天起，城中正午要等到申时才算。
{ alive("kukaku"):
    空觉看着那个敲钟的小人，捻了一颗念珠。
    「寺里的钟一百零八下，是为了除烦恼。」他淡淡道，「这个钟，是为了添烦恼。」 # speaker:kukaku
}
* [替大殿上紧发条]
    你每日替大殿上发条，成了天下唯一一个「时计奉行」。俸禄不多，但没人敢说你迟到。 # wrath:-1
    { r != "":
        {name_of(r)}的约，你也只能按大殿的时辰赴了。 # bonus:{r}:-6
    }
* [悄悄拨回真时辰]
    第二天，城中谁也说不准现在几时。只有你知道。 # wrath:+1
    { r != "":
        {name_of(r)}发现你的影子和时计对不上。 # hint:{r}:你知道城中真正的时辰，{ta(r)}起了疑
    }
* { alive("kukaku") } [把时计送去菩提寺]
    空觉把时计供在佛前。每到整点，小人敲一下钟，他念一句佛号。 # bonus:kukaku:10 # hint:kukaku:你送他南蛮时计，他嫌你俗，却收下了
- -> END

=== moon_waka ===
~ temp r = random_alive("asagiri")
月见和歌 # title:月见和歌
昨夜十五，大殿在天守顶层办月见宴，令诸人以「月」为题斗和歌。今晨的结果张贴在大手门上。
头名是大殿自己。歌曰：「月亮圆又圆，好像大饭团，吃了它。」评语写着：质朴雄浑，有古风。
朝雾的歌排在第二。她把今晨的榜单揭下来，叠成一只纸鹤，又一口气吹进了护城河。
「妾身那首写的是残月。」她倚着橹窗，指尖蘸着露水在栏杆上写字，「残月好，残月不必圆给谁看。」 # speaker:asagiri
* [夸大殿的饭团好]
    你当众吟诵了三遍「吃了它」，大殿感动得把饭团赏了你。是真的饭团。 # wrath:-1 # bonus:asagiri:-8
* [替朝雾抄一遍残月]
    你把她的歌抄在短册上，挂在她窗下的樱枝上。 # bonus:asagiri:12
    { r != "":
        樱枝底下，{name_of(r)}正好路过。 # hint:{r}:{ta(r)}看见你给朝雾挂了短册
    }
* [写一首比大殿更烂的]
    你写：「月亮是什么，我不知道，主公知道。」大殿说你有慧根。 # wrath:-1
    { r != "":
        {name_of(r)}笑得把茶喷在了袴上。 # bonus:{r}:6
    }
- -> END

=== horse_race ===
~ temp r = random_alive("")
马场竞马 # title:马场竞马
马场上插满了家纹旗，各家把最好的马牵出来竞驰。大殿那匹黑马「夜叉」连赢四十七场，受封三百石知行，比你还多。
其实诀窍很简单：谁的马跑在夜叉前面，谁家就要改易。所以骑手们一到弯道，全都勒马看风景。
今日大殿点名要你下场。你只有一匹驮米的老马，名叫「近侍」。
{ alive("hayato"):
    「父亲的马从不会输。」隼人骑在一匹栗毛马上，笑得像狼，「输了的，都活不到第二天。我陪你跑，赌谁先勒马。」 # speaker:hayato
}
{ kills_total >= 2:
    大殿拍着夜叉的脖子冲你笑：「我的马一天跑一场。你一夜……嗯，你比它勤快。」
}
* [到了弯道就勒马]
    「近侍」在弯道上停下来啃草。大殿大笑，说这马比你懂事。 # wrath:-1
    { r != "":
        满城都看见你连马都认了怂。{name_of(r)}笑得最久。 # bonus:{r}:-8
    }
* [真跑，跑到死]
    「近侍」一头撞过了终点线，夜叉第一次看见了别的马的屁股。满场死寂。大殿说：「好马。」 # wrath:+1
    { r != "":
        {name_of(r)}看你的眼神变了。 # bonus:{r}:15 # hint:{r}:你的老马赢了夜叉，{ta(r)}记住了
    }
* { alive("hayato") } [让若殿先过线]
    隼人冲过终点，回头看你，笑了：「大人这是押宝？」 # bonus:hayato:10 # hint:hayato:你让他赢了一场，他记着
- -> END

=== tsujigiri ===
~ temp r = random_alive("inumaru")
辻斩 # title:辻斩
城下町又出了辻斩。一连三夜，四条辻口各倒了一具尸首，都是一刀，从左肩斜到右腰，干净得像裁纸。
町奉行贴出告示：凡夜行者需提灯笼。于是第四夜，死的是一个提着灯笼的。
町人们说，那刀客额上缠着白布，像钵卷。说这话的人，都朝犬丸住的长屋瞟了一眼。
「我一夜没出门。」犬丸蹲在檐下磨刀，头也不抬，「刀比话快。可我的刀，不砍提灯的人。」 # speaker:inumaru
{ alive("hyoe"):
    兵卫派人来传话：犬丸是他的人。谁要动犬丸，先来动他这只独臂。
}
* [替犬丸作证]
    你对町奉行说，那几夜犬丸在你府上守门。这是谎话，但町奉行信了。 # bonus:inumaru:12
    { r != "":
        可你的谎，{name_of(r)}听得出来。 # hint:{r}:{ta(r)}知道你替犬丸撒了谎
    }
* [夜里提灯去守辻]
    你在辻口站到天明，没等到刀客，只等到一只野狗，冲你摇了摇尾巴。 # wrath:-1
    { r != "":
        你困得睁不开眼，{name_of(r)}的宴今夜难对付了。 # bonus:{r}:-6
    }
* [向大殿禀报犬丸可疑]
    大殿很高兴：「好啊，抓到了就让他在马场上再斩一次，我想看。」 # wrath:-1 # bonus:inumaru:-12 # hint:inumaru:你在大殿面前点了他的名，他的刀记得
- -> END

=== noh_whim ===
~ temp r = random_alive("tsukiya")
道成寺 # title:道成寺
大殿昨夜看完《道成寺》，今早突发奇想：要亲自演。演白拍子，戴般若面，从吊钟里钻出来变成大蛇。
问题是能舞台上的吊钟一百二十斤，而大殿的腰围也不遑多让。钟落下来时，大殿卡在了里头。
太鼓手不敢停，笛手不敢停，满座的家臣不敢停止喝彩。足足一刻钟，钟里传出闷闷的叫好声：「好！再来！」
「主公在钟里，演得比我好。」月弥摘下自己的小面，笑得眼角弯弯，「至少他是真的出不来。」 # speaker:tsukiya
* [亲手把钟抬起来]
    你一个人抬起了半边钟，大殿钻出来时满脸般若的泪痕。他说你力大，有赏。 # wrath:-1
    { r != "":
        你的手腕扭了，{name_of(r)}看见你端茶都在抖。 # bonus:{r}:-8 # hint:{r}:{ta(r)}看见你的手在抖
    }
* [请月弥教你一段]
    月弥手把手教了你一段乱拍子，指尖冰凉。 # bonus:tsukiya:10 # hint:tsukiya:他教你的那段舞，暗含伊贺的步法
* [让钟再扣一会儿]
    你说「主公正入佳境」，命乐师再奏一遍。大殿在钟里喊到嗓子哑了。 # wrath:+1
    { r != "":
        {name_of(r)}在人群里朝你眨了眨眼。 # bonus:{r}:12
    }
- -> END
