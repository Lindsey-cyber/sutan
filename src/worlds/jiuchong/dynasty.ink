// ═══════════════════════════════════════════════════════════
//  《九重夜宴》晨钟幕间
//  入口：ChoosePathString("dawn")
//  标签：# title:场景名  # speaker:角色id
//        # wrath:±1  # bonus:角色id:整数  # hint:角色id:文本
//  陛下不在八人之中，他的话一律写作旁白，不带 speaker。
// ═══════════════════════════════════════════════════════════

VAR day = 2
VAR wrath = 0
VAR alive_count = 8
VAR kills_total = 0
VAR st_zhaohua = "normal"
VAR st_peijing = "normal"
VAR st_xiaolie = "normal"
VAR st_xuanwei = "normal"
VAR st_jingheng = "normal"
VAR st_linwan = "normal"
VAR st_chenge = "normal"
VAR st_yunsheng = "normal"
VAR last_target = "xiaolie"
VAR last_card = "kill"
VAR last_success = true
VAR last_method = "正道"

// ───────────────────────── 工具函数 ─────────────────────────

=== function name_of(id) ===
{ id:
- "zhaohua": ~ return "沈昭华"
- "peijing": ~ return "裴敬之"
- "xiaolie": ~ return "萧烈"
- "xuanwei": ~ return "玄微"
- "jingheng": ~ return "景珩"
- "linwan": ~ return "林婉"
- "chenge": ~ return "陈戈"
- "yunsheng": ~ return "云笙"
}
~ return "某人"

// 第三人称代词
=== function ta(id) ===
{ id == "zhaohua" or id == "linwan":
    ~ return "她"
}
~ return "他"

=== function status_of(id) ===
{ id:
- "zhaohua": ~ return st_zhaohua
- "peijing": ~ return st_peijing
- "xiaolie": ~ return st_xiaolie
- "xuanwei": ~ return st_xuanwei
- "jingheng": ~ return st_jingheng
- "linwan": ~ return st_linwan
- "chenge": ~ return st_chenge
- "yunsheng": ~ return st_yunsheng
}
~ return "dead"

=== function alive(id) ===
~ return status_of(id) != "dead"

=== function id_of(n) ===
{ n:
- 1: ~ return "zhaohua"
- 2: ~ return "peijing"
- 3: ~ return "xiaolie"
- 4: ~ return "xuanwei"
- 5: ~ return "jingheng"
- 6: ~ return "linwan"
- 7: ~ return "chenge"
- 8: ~ return "yunsheng"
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

// 昨夜之事最在意的人：情人、配偶、主人、仇敌……死了就往下找
=== function watcher_of(t) ===
~ temp a = ""
~ temp b = ""
{ t:
- "zhaohua":
    ~ a = "jingheng"
    ~ b = "xuanwei"
- "peijing":
    ~ a = "yunsheng"
    ~ b = "xiaolie"
- "xiaolie":
    ~ a = "linwan"
    ~ b = "chenge"
- "xuanwei":
    ~ a = "jingheng"
    ~ b = "zhaohua"
- "jingheng":
    ~ a = "zhaohua"
    ~ b = "peijing"
- "linwan":
    ~ a = "xiaolie"
    ~ b = "chenge"
- "chenge":
    ~ a = "xiaolie"
    ~ b = "linwan"
- "yunsheng":
    ~ a = "peijing"
    ~ b = "jingheng"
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
// 非流血之夜有四成概率改播宫廷日常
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
- "xiaolie":
    { alive("linwan") or alive("chenge"):
        -> funeral_xiaolie
    }
- "linwan":
    { alive("xiaolie"):
        -> funeral_linwan
    }
- "zhaohua":
    { alive("jingheng"):
        -> funeral_zhaohua
    }
- "jingheng":
    { alive("zhaohua") or alive("xuanwei"):
        -> funeral_jingheng
    }
- "peijing":
    { alive("yunsheng") or alive("jingheng"):
        -> funeral_peijing
    }
}
-> white_silk

=== desire_branch ===
{ last_card:
- "lust": -> rumor_lust
- "conquer": -> shame_conquer
- "luxury": -> silver_luxury
}
-> court_pick

// ═══════════════════════ 优先级 1：丧仪与复仇 ═══════════════════════

=== funeral_xiaolie ===
雁门不归 # title:雁门不归
天未亮，将军府的门楣已挂起白幡。北风把灵幡扯得笔直，像一面到死也不肯降的旗。
兵部来人收兵符，翻遍了灵堂，最后在萧烈那只空袖管里摸到了——他把兵符缝进了断臂的袖子。
{ last_method != "正道":
    茶楼里都说大将军死于「{last_method}」。说书人讲到这四个字，便收了醒木，只管给客人续茶。
}
{ alive("linwan"):
    林婉一身缟素跪在灵前，帷帽的垂纱纹丝不动，仿佛连呼吸都省了。
    「将军说过，死了要葬回雁门。」她没有回头，「大人昨夜，也是这么替他想的么？」 # speaker:linwan
}
{ alive("chenge"):
    陈戈抱刀守在棺侧，一夜未眠。面上那个「奴」字被灵烛映着，红得像刚刺上去。
    「将军赎我，用了一匹马。」他哑声道，「我这条命，还值一匹马。」 # speaker:chenge
}
* { alive("linwan") } [替夫人扶灵出城]
    你在雪里走了二十里，靴子冻透。到了城门口，垂纱后的目光第一次落在你身上。 # bonus:linwan:12
    { alive("chenge"):
        陈戈一路跟在你身后三步，刀没离过手。 # hint:chenge:他看见你扶了主母的灵，三步之内皆是刀
    }
* { alive("chenge") } [替陈戈销去奴籍]
    户部的文书送到时，陈戈看了很久，把它折好，塞进了将军的棺木里。 # bonus:chenge:10
    { alive("linwan"):
        林婉轻声道：「大人连恩情，都要抢着施。」 # hint:linwan:她看穿了你的好意，帷帽下藏着刀
    }
* [劝陛下收回兵符]
    陛下龙颜大悦：将军没了，兵符还在，这比将军活着还叫人安心。 # wrath:-1
    { alive("linwan"):
        林婉听说兵符入了内库，把亡夫的铁甲擦了一整夜。 # bonus:linwan:-10
    }
    { alive("chenge"):
        陈戈在府门外坐到天明，雪埋到了腰。 # bonus:chenge:-10 # hint:chenge:兵符被收那日，他认出了你的车驾
    }
- -> END

=== funeral_linwan ===
垂纱落地 # title:垂纱落地
将军府静得像一座空营。林婉的帷帽搁在铜盘里，垂纱上还沾着一点昨夜的胭脂。
{ last_method != "正道":
    坊间说夫人是「{last_method}」没的。林家旧仆听了，当街把自家门匾摘了下来。
}
萧烈坐在门槛上，用仅剩的右手给自己斟酒，斟一杯，洒一半。
「她嫁我那年，林家只剩一座破园子和一箱书。」他把酒盏捏得粉碎，「园子还在，人没了。」 # speaker:xiaolie
{ alive("chenge"):
    陈戈跪在将军身后，像一块还没刻字的碑。
}
「大人是天子的耳目。」萧烈抬起眼，眼白里全是血丝，「你告诉我，是谁。」 # speaker:xiaolie
* { alive("peijing") } [低声说出裴相之名]
    萧烈什么也没说，起身去擦他的刀。擦了一个时辰，刀刃上映出他自己的脸。 # bonus:xiaolie:15 # hint:peijing:萧烈擦了一夜的刀，裴府添了三班护院
* [陪将军喝完这一坛]
    你们喝到更鼓三响。他醉倒前攥着你的手腕喊「阿婉」，你没有挣开。 # bonus:xiaolie:8
    { alive("chenge"):
        陈戈替你们盖上大氅，又把将军的刀挪远了一尺。 # hint:chenge:他挪开了将军的刀，却没挪开盯你的眼
    }
* [请旨追封林氏诰命]
    圣旨下得很快，追封金册上把「婉」字写成了「宛」。陛下说，反正念起来一样。 # wrath:-1 # bonus:xiaolie:-12 # hint:xiaolie:那本写错字的金册，他一页一页烧了
- -> END

=== funeral_zhaohua ===
海棠谢了 # title:海棠谢了
贵妃薨了。六宫照例把沈昭华的胭脂、步摇与四十二件织金罗裙分给了下一位，分得比遗诏还快。
{ last_method != "正道":
    小黄门私下嚼舌，说贵妃是「{last_method}」没的，死时鬓边还簪着一朵血红的海棠。
}
景珩不能为她戴孝。他只能站在御花园的假山后头，对着一株海棠看了一整个早晨。
「她最后一回见我，骂我是条喂不熟的狼。」他笑了一下，比哭还难看，「骂得真准。」 # speaker:jingheng
{ alive("xuanwei"):
    玄微从回廊下走过，拂尘扫过景珩的靴尖，脚步未停。
    「妖星既陨，紫微当明。」 # speaker:xuanwei
}
* [折一枝海棠给他]
    景珩接过海棠，一瓣一瓣揉碎在掌心。「你是来赔罪，还是来看笑话？」 # bonus:jingheng:8 # hint:jingheng:那枝揉碎的海棠，他夹进了兵书里
* [密报陛下殿下失态]
    陛下听罢，只道「这孩子随朕，长情」，赏你一碟樱桃毕罗。 # wrath:-1 # bonus:jingheng:-12 # hint:jingheng:他知道是谁把那个早晨卖给了父皇
* { alive("xuanwei") } [请国师为贵妃超度]
    玄微冷冷道：「妖孽不度。」可当夜紫霄观里多燃了一盏灯，不知为谁。 # bonus:xuanwei:8
    景珩听说后，远远朝你点了点头。 # bonus:jingheng:5
- -> END

=== funeral_jingheng ===
东宫无主 # title:东宫无主
三皇子的灵柩从玄武门偏门抬出。陛下没有临丧，只遣内侍传了一句：「宫人所出，不必鸣钟。」
{ last_method != "正道":
    城南的说书人已把此事编成新段子，题目就叫「{last_method}」，一场两文钱，座无虚席。
}
{ alive("zhaohua"):
    沈昭华不能为他穿白，便在昭阳殿砸了一整架琉璃盏，砸完又命人照原样买回来，再砸一遍。
    「大人来得巧。」她赤足踩在碎琉璃上，笑得像雪里开的海棠，「替本宫数数，碎了几个？」 # speaker:zhaohua
}
{ alive("xuanwei"):
    玄微在紫霄观为他焚了一夜青词。天亮时，这位辟谷三十年的老道，第一次讨了一碗粥。
    「我教他观星。」他低声道，「没教他看人。」 # speaker:xuanwei
}
* { alive("zhaohua") } [替贵妃拾净碎琉璃]
    你跪下去一片一片地捡，手指划破了三道。沈昭华看着你的血，忽然不笑了。 # bonus:zhaohua:12
    { alive("xuanwei"):
        玄微听闻此事，在观中多起了一卦。 # hint:xuanwei:他卜出你与妖妃同卦，疑你们合谋害了景珩
    }
* { alive("xuanwei") } [陪国师焚完青词]
    灰烬冷透时，玄微把景珩少时抄的一卷《道德经》塞进了你手里。 # bonus:xuanwei:12
    { alive("zhaohua"):
        沈昭华在角楼上看见了，咬断了一缕青丝。 # hint:zhaohua:她认定你投了那个牛鼻子老道
    }
* [奏请追封皇子亲王]
    陛下想了想，追封景珩为「恭顺王」。满朝都夸你善体圣意，没人敢笑那个「顺」字。 # wrath:-1
    { alive("zhaohua"):
        沈昭华把追封诏书剪成了一对窗花。 # bonus:zhaohua:-10
    }
    { alive("xuanwei"):
        玄微说：死人要谥号做什么，是活人要台阶。 # bonus:xuanwei:-10
    }
- -> END

=== funeral_peijing ===
算盘散珠 # title:算盘散珠
天还没亮，裴府已贴上了户部的封条。抄家的兵丁在地窖里挖出一整面银砖砌的墙，墙缝里塞着二十年的账册，蛀虫都吃胖了。
裴敬之那把紫檀算盘抬出来时散了架，算珠滚了一院子，满府仆役趴在雪地里抢。
{ last_method != "正道":
    御史台的人说，裴相是「{last_method}」去的。说完便低头记账——记的是自己弹劾过他几回。
}
{ alive("yunsheng"):
    云笙倚着裴府门前的石狮子，清唱了半句「空忆前盟不暂忘」，冲你抛了个眼风。
    「老东家去了，他的秘密可还活着，正满城找新东家。大人，出个价？」 # speaker:yunsheng
}
{ alive("jingheng"):
    街角停着一辆青帷马车，帘子掀了一角又放下。替他输送钱粮的那把算盘散了，东宫一下子远了三百里。
    「裴相欠我一句承诺。」帘后的声音很轻，「这笔账，如今该向谁讨？」 # speaker:jingheng
}
* { alive("yunsheng") } [买下裴相的私账]
    云笙把账册塞进你袖中，指尖顺势在你腕上一勾。「买卖愉快。大人买过它这件事，我也会卖。」 # bonus:yunsheng:10
    { alive("jingheng"):
        黄昏前，这消息已进了三皇子府。 # hint:jingheng:他听说裴相的私账落进了你袖中
    }
* { alive("jingheng") } [许诺补上殿下亏空]
    帘子后传来一声轻笑：「好。从今日起，大人就是本王的算盘。」 # bonus:jingheng:12 # hint:jingheng:你许过的银子，他一两一两记着
* [将抄家清单献给陛下]
    陛下翻到第三页笑出了声，翻到第九页睡着了，清单盖在龙颜上，像一床薄被。 # wrath:-1
    { alive("yunsheng"):
        云笙在清单「戏班」一栏里看见了自己的名字，作价三百两。 # bonus:yunsheng:-10 # hint:yunsheng:他在抄家清单上看见了自己的身价
    }
    { alive("jingheng"):
        清单上有一行被朱笔圈了出来：「三皇子府，岁银八万。」 # bonus:jingheng:-12
    }
- -> END

=== white_silk ===
白绫与流言 # title:白绫与流言
天亮前，有人从御井里打上来一条白绫，湿漉漉的，沉得像一截人。不到午时，九重宫阙都知道了{name_of(last_target)}的死讯。
{ last_method != "正道":
    流言说那是「{last_method}」。宫里的流言，向来比仵作的格目准。
}
{ alive("yunsheng"):
    云笙在梨园吊嗓，顺口编了两句新词：「白绫三尺系春愁，一夜东风到灵头——」
    「大人别瞪我。死人不赏钱，活人才赏。」 # speaker:yunsheng
- else:
    梨园里没了吊嗓声，只剩几声猫叫。宫人把{name_of(last_target)}的遗物收进樟木箱，箱子比人还安静。
}
{ kills_total >= 3:
    这已是第{kills_total}个了。尚食局开始按人头减膳，省下的面粉，拿去糊了白灯笼。
}
* [为亡者守灵一夜]
    ~ temp w = random_alive(last_target)
    你在灵前坐到鸡鸣，雪落了满肩。
    { w != "":
        {name_of(w)}隔着窗纸看见你的侧影，说你哭了。 # bonus:{w}:8
    }
* [买通说书人改词]
    ~ temp w2 = random_alive(last_target)
    第二天，说书人把凶手改成了一只发了疯的白鹤。听众不信，却都笑了。
    { w2 != "":
        只有{name_of(w2)}没笑。 # hint:{w2}:有人花钱改了说书人的词，{ta(w2)}知道是谁
    }
* [向陛下复命领赏]
    ~ temp w3 = random_alive(last_target)
    陛下赏你一匹缎子，颜色恰好是白的。 # wrath:-1
    { w3 != "":
        {name_of(w3)}看见你抱着白缎出宫，脸色比缎子还白。 # bonus:{w3}:-10
    }
- -> END

// ═══════════════════════ 优先级 2：欲望的余波 ═══════════════════════

=== rumor_lust ===
~ temp t = last_target
~ temp w = watcher_of(t)
枕边风 # title:枕边风
天还没亮，浣衣局的井台边已经嚼开了：昨夜{name_of(t)}的衣带，是被谁的手解开的。
{ last_method != "正道":
    她们还说，用的是「{last_method}」的法子——说到此处便压低了嗓子，你推我搡地笑作一团。
}
{ alive(t):
    { t:
    - "zhaohua":
        「大人昨夜的手，比陛下的暖。」沈昭华对镜描眉，「别得意，暖手炉本宫有十几个。」 # speaker:zhaohua
    - "peijing":
        「昨夜的账，老夫记下了。」裴敬之捻着胡须，「本钱是一夜，利钱嘛……慢慢算。」 # speaker:peijing
    - "xiaolie":
        「……昨夜的事，忘了。」萧烈背过身去，独臂扶着廊柱，耳根红得像雁门的落日。 # speaker:xiaolie
    - "xuanwei":
        「三十年。」玄微的拂尘在抖，「三十年道行，抵不过一盏酒、一截衣袖。」 # speaker:xuanwei
    - "jingheng":
        「父皇的人，原来是这个滋味。」景珩支着下巴打量你，「和偷来的东西一样，格外香。」 # speaker:jingheng
    - "linwan":
        「将军若问起，我便说是捡的。」林婉隔着垂纱，把你昨夜落下的玉扣推回来，「大人最好也这么说。」 # speaker:linwan
    - "chenge":
        陈戈一个字也没说。他把你昨夜遗落的带钩放进你掌心，转身就走，面上那个奴字红得发烫。
    - "yunsheng":
        「这一出我不卖。」云笙倚着门框哼了句「春宵苦短日高起」，「除非，有人出价比大人高。」 # speaker:yunsheng
    }
}
{ w != "" and w != t:
    {name_of(w)}在回廊里与你擦肩而过，目光像一根在醋里泡过的针。
}
* [撒银子压住流言]
    你撒出去的银子，够浣衣局的婆子们闭嘴三天。第四天，她们改说别人了。 # bonus:{t}:10
    { w != "" and w != t:
        可银子封得住嘴，封不住眼。 # hint:{w}:{ta(w)}听说了{name_of(t)}与你那一夜的事
    }
* [任它烧，越旺越好]
    流言生了翅膀，飞进每一扇窗。{name_of(t)}一整日没敢出门。 # bonus:{t}:-6
    { w != "" and w != t:
        而{name_of(w)}从流言里，听出了别的门道。 # bonus:{w}:8
    }
* [说给陛下当个笑话]
    陛下笑得打翻了荔枝盘，说你比教坊的参军戏还逗。 # wrath:-1 # bonus:{t}:-12 # hint:{t}:{ta(t)}知道是你把那一夜说给了陛下听
- -> END

=== shame_conquer ===
~ temp t = last_target
~ temp w = watcher_of(t)
丹墀跪痕 # title:丹墀跪痕
一夜之间，满宫都知道{name_of(t)}在你面前低了头。洒扫的小黄门走到那块金砖前都要绕道，仿佛膝印还烙在上头。
{ last_method != "正道":
    都说你用了「{last_method}」。手段越脏，传得越快。
}
{ alive(t):
    { t:
    - "zhaohua":
        沈昭华对着菱花镜敷了三遍粉，仍盖不住眼角那一点红。「笑吧。等本宫翻过身来，叫你跪着笑。」 # speaker:zhaohua
    - "peijing":
        裴敬之拨着算盘，拨来拨去总差一颗珠子。「老夫跪了一次，便要从大人身上找补十次。这叫账。」 # speaker:peijing
    - "xiaolie":
        萧烈把空袖掖进腰带，掖了三回才掖住。「雁门关下我没跪过。昨夜那一下，就当还给朝廷的。」 # speaker:xiaolie
    - "xuanwei":
        「贫道的道心，裂了一道缝。」玄微闭着眼，「从缝里望出去，竟全是你。」 # speaker:xuanwei
    - "jingheng":
        「你叫一个皇子跪了。」景珩笑得像在嚼碎瓷，「来日登基，我把这一幕刻上丹墀，叫你天天跪着看。」 # speaker:jingheng
    - "linwan":
        「我是林家的女儿。」林婉的垂纱湿了一角，「林家的女儿，从前只跪祠堂。」 # speaker:linwan
    - "chenge":
        「将军赎我那天，我跪过一次。」陈戈哑声道，「昨夜是第二次。不会有第三次。」 # speaker:chenge
    - "yunsheng":
        「跪一跪又不掉肉。」云笙掸了掸膝上的灰，「只是我这膝盖从前只跪祖师爷。大人记得给我上炷香。」 # speaker:yunsheng
    }
}
{ w != "" and w != t:
    {name_of(w)}听说了此事，整个早晨没动筷子。
}
* [私下扶起，替其遮羞]
    你在廊柱后伸出手。{name_of(t)}迟疑了许久，终究握住了。 # bonus:{t}:12
    { w != "" and w != t:
        这一幕偏被人瞧见了。 # hint:{w}:{ta(w)}看见你扶起了{name_of(t)}，猜不透你图什么
    }
* [早朝上再提一句]
    你在早朝上轻描淡写提了一句，满殿笑声像石子一样砸下去。 # bonus:{t}:-10 # hint:{t}:昨夜之辱，{ta(t)}发誓要你十倍奉还
    { w != "" and w != t:
        {name_of(w)}在人丛里看着你，头一回露出了惧色。 # bonus:{w}:10
    }
* [请陛下赐一副金枷]
    陛下拊掌称妙，金枷当天就送到了，枷上錾着你的名字。 # wrath:-1 # bonus:{t}:-15
- -> END

=== silver_luxury ===
~ temp t = last_target
~ temp w = watcher_of(t)
质库门前 # title:质库门前
清晨，城西质库门口排起了长龙。有人认出队尾那个抱着锦匣的家仆，正是{name_of(t)}府上的人。
{ last_method != "正道":
    放印子钱的说，这笔账是「{last_method}」做出来的，利钱比三伏天的日头还毒。
}
{ alive(t):
    { t:
    - "zhaohua":
        「本宫把陛下赐的东珠当了。」沈昭华拨着空了一半的妆奁，「反正陛下也记不得赐过谁。」 # speaker:zhaohua
    - "peijing":
        裴敬之对着空了一半的银窖，把算盘打了九遍，九遍的数都不一样。「不对，银子不会自己长腿。」 # speaker:peijing
    - "xiaolie":
        「北营欠饷三月了。」萧烈把御赐的金错刀拍在柜台上，「当了，换粮。」 # speaker:xiaolie
    - "xuanwei":
        玄微在紫霄观门口支了个卦摊，一卦十文。「辟谷三十年，」他面无表情，「今日才知香火也要吃饭。」 # speaker:xuanwei
    - "jingheng":
        景珩把生母留下的唯一一支银簪押了。「记下来，」他对随从说，「哪家收的，来日抄哪家。」 # speaker:jingheng
    - "linwan":
        「林家最后一箱书，换了三斗米。」林婉把书箱钥匙放在你面前，「祖宗若知道，要从祠堂里坐起来。」 # speaker:linwan
    - "chenge":
        「马卖了。」陈戈把一串铜钱放在将军案上，攥得指节发白，「将军赎我用的，也是一匹马。」 # speaker:chenge
    - "yunsheng":
        「行头都当了。」云笙空着手比了个水袖，「如今只能唱清水戏，清水不收钱。」 # speaker:yunsheng
    }
}
{ w != "" and w != t:
    {name_of(w)}的人已经在打听：{name_of(t)}还欠谁多少，哪张借据能贱价收。
}
* [撕掉一半借据]
    你把借据撕了一半，丢进炭盆。{name_of(t)}看你的眼神，像在看一个更可怕的债主。 # bonus:{t}:10
    { w != "" and w != t:
        这份慷慨落在{name_of(w)}眼里，像是收买。 # hint:{w}:{ta(w)}疑你在用银子收买{name_of(t)}
    }
* [把借据转手卖了]
    借据在三家手里转了一圈，利钱又生出了利钱。 # bonus:{t}:-8
    { w != "" and w != t:
        收下借据的，正是{name_of(w)}。 # bonus:{w}:10 # hint:{w}:{ta(w)}手里攥着{name_of(t)}的借据
    }
* [将所得献入内帑]
    陛下拿银锭在太液池上打水漂，漂了九下，龙颜大悦。 # wrath:-1 # hint:{t}:{ta(t)}亲眼看着自己的银子沉进了太液池
- -> END

// ═══════════════════════ 优先级 3：陛下召见 ═══════════════════════

=== summons ===
{ wrath:
- 0: -> summons_light
- 1: -> summons_mid
}
-> summons_heavy

=== summons_light ===
~ temp t = last_target
~ temp card = card_name()
半个胡饼 # title:半个胡饼
天刚亮，一个小黄门捧着朱漆食盒来叩门。揭开盒盖，里头只有半个冷透的胡饼，和一张御笺：「朕昨夜，吃得不香。」
你明白，陛下说的是你在{name_of(t)}那里落了空的那场「{card}」。
{ alive(t):
    {name_of(t)}恰好从宫道那头经过，朝你微微一笑，像在看一个刚从高跷上摔下来的杂耍艺人。
}
小黄门临走补了一句：「陛下说，胡饼凉了还能热，人凉了就难说了。」
* [当面把冷饼吃净]
    你当着小黄门的面，把半个冷胡饼嚼得干干净净。他回去复命，添油加醋夸你忠心。 # hint:{t}:陛下盯着这一局，今夜不能再输
* [将罪责推给{name_of(t)}]
    你说是{name_of(t)}使了阴招。小黄门记下了，{name_of(t)}也很快知道了。 # bonus:{t}:-8 # hint:{t}:{ta(t)}知道你在御前咬了{ta(t)}一口
* [回赠一盒水晶脍]
    陛下吃得很香，顺手把你府上的厨子也召进了宫。从此你只能吃冷胡饼。 # wrath:-1 # bonus:{t}:-6
- -> END

=== summons_mid ===
~ temp t = last_target
~ temp card = card_name()
人肉球门 # title:人肉球门
你被领进宫中蹴鞠场，陛下要你当球门——不是比喻。你站在两根竹竿当中，头顶系着一只风流眼。
陛下连踢三球，球球擦着你的耳朵过去：「昨夜那场「{card}」，你输给了{name_of(t)}。朕的球，可从不踢偏两回。」
{ alive(t):
    {name_of(t)}也被召来陪驾，坐在看台上剥橘子，橘皮一瓣一瓣扔到你脚边。
}
第四球正中你的面门。陛下笑出了眼泪，满场的内侍跟着笑出了眼泪。
* [捧球跪献，再请一脚]
    你双手捧球跪下。陛下又踢了一脚，这回踢得很开心。 # wrath:-1 # bonus:{t}:-12 # hint:{t}:{ta(t)}看过你跪着捧球，再也不怕你了
* [请旨今夜再战{name_of(t)}]
    陛下把橘子籽弹到你脸上：「好。今夜再输，你就来当一个月的球门。」 # bonus:{t}:10
* [擦净鼻血，一言不发]
    你擦净了血，站得笔直。陛下觉得无趣，挥手叫你退下。 # hint:{t}:陛下的耐心，只剩最后一脚
- -> END

=== summons_heavy ===
~ temp t = last_target
~ temp card = card_name()
三样点心 # title:三样点心
你醒来时，府门外停着一辆青布小车。车上没有人，只有一卷白绫、一壶鸩酒、一把匕首，叠得整整齐齐，像三样随你挑的点心。
传旨的老内侍坐在门槛上剔牙：「陛下说了，这是赐，不是赐死。大人挑一样带在身边，留个念想。」
「昨夜那场「{card}」，又败给了{name_of(t)}。陛下原话：近臣的脑袋，暂且寄存在你脖子上。」
{ alive(t):
    {name_of(t)}遣人送来一盒蜜饯，附笺四字：「苦后回甘。」
}
* [献出全部田产赎罪]
    地契一张张送进宫，你的宅子空得能听见回声。 # wrath:-1 # bonus:{t}:-15 # hint:{t}:你已一无所有，{ta(t)}闻得到你的惶恐
* [请老内侍喝盏茶]
    老内侍喝了茶，夸了你的茶盏，然后告诉你陛下近来爱听什么。 # bonus:{t}:6
* [立誓今夜必成]
    你对着那卷白绫发了誓。老内侍点点头，把白绫留下了。 # bonus:{t}:15 # hint:{t}:今夜若再败，城门上便挂你的头
-
老内侍走前回头：「大人，三样东西，您挑哪一样？」
* [白绫，体面些]
    他记下了，说白绫要提前熨平。 # hint:{t}:内侍省已经替你熨好了白绫
* [一样也不要]
    他笑了，说每个人都这么讲，然后把三样都留下了。
- -> END

// ═══════════════════════ 其余：宫廷日常 ═══════════════════════

// 用 day 做步进（3 与 7 互质），再用 shuffle 抖动 0~2，
// 相邻两天的序号差为 1~5，模 7 不为 0，故不会连续两天相同。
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
-> cricket

=== function scene_ok(k, strict) ===
~ temp seen = 0
~ temp ok = true
{ k:
- 1:
    ~ seen = READ_COUNT(-> star_omen)
- 2:
    ~ seen = READ_COUNT(-> lantern_fest)
- 3:
    ~ seen = READ_COUNT(-> dead_crane)
- 4:
    ~ seen = READ_COUNT(-> kitchen_feud)
    ~ ok = alive("peijing")
- 5:
    ~ seen = READ_COUNT(-> tribute_lion)
- 6:
    ~ seen = READ_COUNT(-> cold_palace)
    ~ ok = alive("zhaohua")
- 7:
    ~ seen = READ_COUNT(-> cricket)
}
{ strict and seen > 0:
    ~ return false
}
~ return ok

=== go_scene(k) ===
{ k:
- 1: -> star_omen
- 2: -> lantern_fest
- 3: -> dead_crane
- 4: -> kitchen_feud
- 5: -> tribute_lion
- 6: -> cold_palace
- 7: -> cricket
}
-> cricket

=== star_omen ===
~ temp r = random_alive("")
荧惑守心 # title:荧惑守心
钦天监正一早跪在丹墀下，奏称昨夜荧惑守心，大凶，主「近臣有血光」。满朝文武齐刷刷看向你。
监正擦了擦他的水晶叆叇，又补奏一句：也可能是观星台的铜仪生了锈，看岔了。陛下命他回去再看，看不准就不必回来了。
{ alive("xuanwei"):
    玄微拂尘一摆，越众而出，没看你，只看着殿外的雪。
    「荧惑守心，应在宫中妖邪。贫道今夜开坛，替陛下把这颗星请走。」 # speaker:xuanwei
- else:
    国师已不在了。紫霄观的小道童抱着一本翻烂的星图，在殿外急得直哭——他只认得北斗。
}
* [请旨亲守观星台]
    你在观星台上冻了一夜，荧惑没动，你的胡须结了冰。陛下听说后，赐了一碗姜汤。 # wrath:-1
    { r != "":
        你的手冻得僵直，{name_of(r)}的酒杯，今夜怕是端不稳了。 # bonus:{r}:-8
    }
* { alive("peijing") } [说那颗星应在裴相]
    陛下若有所思地看了裴敬之一眼。裴敬之手里的笏板，掉了。 # bonus:peijing:-10 # hint:peijing:你在御前借天象咬了他一口
    { alive("zhaohua"):
        沈昭华在珠帘后掩口而笑。 # bonus:zhaohua:10
    }
* [说那颗星应在自己]
    满殿愕然。陛下大笑，赏你一副软甲，甲上錾着「替死」二字。
    { r != "":
        从此{name_of(r)}见了你，都离你三尺远。 # bonus:{r}:-6 # hint:{r}:你在御前自认血光，{ta(r)}觉得你疯了
    }
- -> END

=== lantern_fest ===
~ temp r = random_alive("")
~ temp s = random_alive("yunsheng")
上元鳌山 # title:上元鳌山
上元的鳌山灯还没拆。丹凤门外十丈高的灯楼上，万盏宫灯在晨雾里将熄未熄，像一座烧剩了的天宫。
今晨的乐子是：灯楼顶上那盏最大的走马灯卡住了，只停在一幅画上——画的是五马分尸。
礼部尚书当即奏称，此乃「五马献瑞」。没人敢笑。
{ alive("yunsheng"):
    云笙踩着残雪从灯下走过，顺手摘了一盏兔儿灯塞给你。
    「走马灯为何卡住？因为昨夜有人往里塞了一张字条。」他笑，「谁的字条，明码标价。」 # speaker:yunsheng
- else:
    卖元宵的老汉把最后一碗端给了你，说不要钱——今年死的人多，元宵卖不完。
}
* [亲手转到下一幅]
    下一幅是「百官跪迎」。可灯又卡住了，卡在你跪着的那一格。陛下在城楼上大笑，说你连灯都会拍马屁。 # wrath:-1
    { r != "":
        宫里从此叫你「走马灯」。{name_of(r)}叫得最响。 # bonus:{r}:-8
    }
* { alive("yunsheng") and s != "" } [买下那张字条]
    字条上是{name_of(s)}的生辰八字，后面跟一句「上元夜，灯下见」。 # bonus:{s}:12 # hint:yunsheng:他把字条卖给你之前，先抄了一份
* [提一盏兔儿灯回府]
    你提着兔儿灯穿过半座宫城。凡看见你的人，都觉得你今日心情很好，这让他们很不安。
    { r != "":
        {name_of(r)}尤其不安。 # hint:{r}:你提灯而笑，{ta(r)}猜你昨夜又得了手
    }
- -> END

=== dead_crane ===
~ temp r = random_alive("")
太液池死鹤 # title:太液池死鹤
天刚亮，太液池的冰面上凿开一个窟窿，内侍用长竿捞上来一只丹顶鹤，冻得梆硬，脖子打了个结。
这是陛下御笔题过「寿」字的那只。上个月它刚受封「一品仙禽」，俸禄比七品县令还高。
尚宫局连夜查案，在它的嗉囊里剖出三粒金丹——紫霄观的金丹。
{ alive("xuanwei"):
    「金丹乃延寿之物。」玄微脸色铁青，顿了顿，「于人。」 # speaker:xuanwei
- else:
    国师去后，紫霄观再无人炼丹。这三粒是哪儿来的，没人说得清。
}
陛下下旨：仙禽薨逝，辍朝一日，百官素服——你除外，你得去给鹤写墓志铭。
* [写一篇千字墓志]
    陛下读到「其颈虽折，其志不屈」时潸然泪下。 # wrath:-1
    { r != "":
        满朝都知道你给一只鹤写了一千字。{name_of(r)}说，你没给昨夜的人写过一个字。 # bonus:{r}:-8
    }
* { alive("xuanwei") } [替国师遮掩金丹]
    你说是鹤自己啄了丹炉。玄微看了你一眼，那一眼里头一回有了人味。 # bonus:xuanwei:12 # hint:xuanwei:他欠你一只鹤的人情，又恨欠你
* [把鹤炖了献给陛下]
    陛下沉默良久，吃了一碗，说有点柴。 # wrath:+1
    { r != "":
        {name_of(r)}听说后，觉得你胆子真大，悄悄对你另眼相看。 # bonus:{r}:12
    }
- -> END

=== kitchen_feud ===
御膳房斗富 # title:御膳房斗富
御膳房今日不做饭，在斗富。起因是裴府的厨子夸口：相府一道鹌鹑羹要宰三百只鹌鹑，只取舌头。
尚食局不服，当即端出一道「雪里藏珍」：一碗白饭，饭里埋着七十二颗东珠。
「白饭硌牙，鹌鹑舌头也不过是舌头。」裴敬之亲自来评，筷子在两碗间点了三遍，「老夫府上最值钱的菜，是一本账。大人要不要尝尝？」 # speaker:peijing
{ alive("xiaolie"):
    萧烈从廊下经过，看了一眼那碗珍珠饭，没有停步。
    「北营的兵，三天没见白米了。」 # speaker:xiaolie
}
* [判相府胜]
    裴敬之笑眯眯地塞给你一只鹌鹑腿——金的。 # bonus:peijing:12
    { alive("xiaolie"):
        萧烈听说了，冷笑一声。 # hint:xiaolie:他听说你在珍珠饭前替裴相叫了好
    }
* [判尚食局胜]
    尚食局的厨子们把你抬起来抛了三回。陛下在楼上看见，觉得热闹。 # wrath:-1 # bonus:peijing:-10 # hint:peijing:为一碗饭，你叫他在满宫面前丢了脸
* [把珍珠饭送去北营]
    北营的兵用东珠换了三百石米，吃了一顿饱饭。陛下听说珍珠喂了丘八，脸色很不好看。 # wrath:+1
    { alive("xiaolie"):
        萧烈没有道谢，只派人送来一袋雁门的沙。 # bonus:xiaolie:12
    - else:
        北营的兵朝着京城磕了三个头——磕给你的。 # bonus:peijing:-6
    }
- -> END

=== tribute_lion ===
~ temp r = random_alive("")
龟兹贡狮 # title:龟兹贡狮
龟兹使节牵来一头金毛狮子献给陛下。狮子在丹墀下打了个哈欠，满朝文武齐齐后退一步。
使节说此狮通人性，能辨忠奸：忠臣它舔，奸臣它咬。
陛下大喜，命百官依次从狮前走过。前三位大人都被舔了，第四位还没走到，先晕了过去。
下一个，是你。
{ alive("xiaolie"):
    「别看它的眼睛。」萧烈在你身后低声道，「看它的爪子。」 # speaker:xiaolie
}
* [大步走到狮子面前]
    狮子嗅了嗅你，舔了你一脸。陛下抚掌：「忠臣！」只有你知道，你袖里藏着一块羊肉。 # wrath:-1
    { r != "":
        {name_of(r)}看见了那块掉在地上的羊肉。 # hint:{r}:{ta(r)}看见你袖里掉出一块羊肉
    }
* [请陛下先行一试]
    满殿死寂。陛下看了你很久，大笑一声「好胆」，命狮子把你舔了三遍，舔掉你脸上一层皮。 # wrath:+1
    { r != "":
        {name_of(r)}从此敬你三分胆色。 # bonus:{r}:12
    }
* { alive("xiaolie") } [听将军的，看爪子]
    你盯着狮爪走过去。狮子没咬，也没舔，只是趴下了。萧烈在身后轻轻「嗯」了一声。 # bonus:xiaolie:10
    陛下觉得没看着热闹，有点扫兴。 # hint:xiaolie:他教过你看狮爪，便当你是自己人
- -> END

=== cold_palace ===
冷宫夜歌 # title:冷宫夜歌
一连三夜，冷宫里都传出女人的歌声，唱的是《长恨歌》，唱到「宛转蛾眉马前死」便断，第二夜又从头唱起。
冷宫里只住着一位废了二十年的老太妃——可老太妃是个哑巴。
沈昭华一夜未眠。今晨她把你召进昭阳殿，珠帘后的脸白得像雪。
「大人替本宫去看看。」她的指甲掐进了掌心，「看看那地方，是不是已经替本宫留好了屋子。」 # speaker:zhaohua
{ alive("yunsheng"):
    出殿时，你听见回廊里云笙正在吊嗓，吊的恰好是《长恨歌》。他看见你，唱得更响了。
}
* [三更夜探冷宫]
    你在冷宫墙根守到三更，只看见一只白猫蹲在井沿上，冲着月亮叫得像人在唱。 # bonus:zhaohua:10
    { alive("yunsheng"):
        第二日云笙问你：猫唱得好，还是我唱得好？ # hint:yunsheng:他知道你三更去过冷宫
    }
* [劝贵妃莫信鬼神]
    沈昭华笑了：「大人不信鬼神，本宫却信冷宫。」她赏你一盒胭脂，叫你走。 # bonus:zhaohua:-6 # hint:zhaohua:她嫌你不懂冷宫二字有多冷
* [奏请陛下封了冷宫]
    陛下准了，顺手把冷宫改成了蛐蛐房。歌声停了，蛐蛐叫了一整夜。 # wrath:-1
    沈昭华听说后只道：封了的门，也能再开。 # bonus:zhaohua:-10
- -> END

=== cricket ===
~ temp r = random_alive("")
镇殿将军 # title:镇殿将军
陛下今早不上朝，在御书房斗蛐蛐。金丝笼里那只叫「铁甲大元帅」，一口能咬断别家蛐蛐的腿。
它已连胜四十七场，受封「镇殿将军」，月领禄米三斗——它吃不完，都进了养虫太监的肚子。
今日陛下要你出一只来斗。你连夜派人去城外乱葬岗抓，抓回一只瘦得像根草的，取名「近臣」。
{ alive("jingheng"):
    「父皇的蛐蛐从不会输。」景珩在一旁看热闹，压低声音，「输了的，都活不到第二天。」 # speaker:jingheng
}
{ kills_total >= 2:
    陛下拍着金笼冲你笑：「朕的元帅一夜咬一只。你一夜……嗯，你比它勤快。」
}
* [让「近臣」认输]
    「近臣」掉头就跑，跑出笼子，钻进了陛下的袖口。陛下大笑，说这虫比你懂事。 # wrath:-1
    { r != "":
        满朝都看见你连蛐蛐都认了怂。{name_of(r)}笑得最久。 # bonus:{r}:-8
    }
* [真斗，斗到死]
    「近臣」一口咬断了「镇殿将军」的腿。满殿死寂。陛下盯着那条断腿看了很久，说：「好虫。」 # wrath:+1
    { r != "":
        {name_of(r)}看你的眼神变了。 # bonus:{r}:15 # hint:{r}:你的虫咬断了陛下的元帅，{ta(r)}记住了
    }
* { alive("jingheng") } [把蛐蛐送给三皇子]
    景珩接过草笼，笑了：「大人这是押宝？」 # bonus:jingheng:10 # hint:jingheng:你送他的蛐蛐，他养在了枕边
- -> END
