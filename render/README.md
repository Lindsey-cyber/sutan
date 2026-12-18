# StoryDate 场景渲染（Blender 脚本）

这里只放**代码**。渲染图、.blend、EXR、视频、素材缓存一律不进 git（见根目录 `.gitignore`）。

- `lib_sd.py`：辅助库（下载 Poly Haven 素材、材质、灯光、相机、后期）。在导演给的版本上修了几个 bug，见下文。
- `jobs/nook.py`：「深夜雨窗阅读角」测试场景，一个脚本出全部镜头。

## 运行

需要 Blender 4.2 LTS。素材第一次运行时自动从 Poly Haven 下载并缓存到 `--assets`。

```
PYTHONPATH=render blender -b --python-use-system-env --factory-startup -P render/jobs/nook.py -- \
    --out OUT --assets ASSETS --work WORK --shot mid --res 1920x1080 --samples 128 --tag final
```

- `--shot`：`mid`（35mm 中景）、`close`（85mm 近景）、`rain`（100mm 雨滴特写）、`macro`（100mm 杯壁水汽）。
  **每个镜头单独开一个 Blender 进程**：同一进程里连续换机位，Blender 4.2 的 Embree 偶尔会段错误。
- 预览：`--res 960x540 --samples 32`（CPU 4 核约 1.5–2 分钟一张）。
- 构图检查：`--engine workbench`（需要 EGL；没有显卡时装 `libegl1 libegl-mesa0 libgl1-mesa-dri` 也能跑）。
- 出现段错误（CPU 上的 Embree 偶发）时加 `--bvh2 1`。
- 第一次交付用的命令：中景 `--shot mid --beads 30000 --drops 1500`，近景 `--shot close`，特写 `--shot rain`，都是 `--res 1920x1080 --samples 128`。
- 常用旋钮：`--lamp`（台灯功率，默认 120）、`--exposure`（默认 0.6）、`--haze`（雾密度，默认 0.014）、
  `--citylum`（窗外城市亮度，默认 0.55）、`--fstop`（中景光圈，默认 1.8）、`--beads/--drops/--runs`（窗上雨滴数量）。

### 在 Colab 上跑（GPU）

```
!wget -q https://download.blender.org/release/Blender4.2/blender-4.2.3-linux-x64.tar.xz && tar xf blender-4.2.3-linux-x64.tar.xz
!apt-get install -y -qq libegl1 libxi6 libxxf86vm1 libxfixes3 libxrender1 libgl1
from google.colab import drive; drive.mount('/content/drive')
# 把 render/ 目录上传到 /content/render，然后：
!for s in mid close rain; do PYTHONPATH=/content/render ./blender-4.2.3-linux-x64/blender -b --python-use-system-env \
   --factory-startup -P /content/render/jobs/nook.py -- --out /content/drive/MyDrive/storydate_renders \
   --assets /content/drive/MyDrive/storydate_assets --work /content/work --shot $s --res 1920x1080 --samples 128 --tag final; done
```
`lib_sd.gpu()` 会自动用 OptiX（没有就 CUDA）。素材缓存放在 Drive 上，断线重连不用重新下载。

## 对导演给的 lib_sd.py 的修改

1. **`box()` / `plane()` 把位置和旋转也"烘"进了网格**：`transform_apply()` 的默认参数是位置、旋转、缩放全部应用，
   结果所有物体的原点都在世界原点，"物体坐标"贴图和以原点为基准的摆放全部错位。改为只应用缩放。
2. **`world_hdri(bg_strength=…)` 隔着玻璃不起作用**：原来只认"相机光线"，穿过玻璃后就不是了。
   实测 bg=None 与 bg=3 窗外亮度 206.09 vs 206.07。改为"相机光线，或只穿过玻璃/水、没有经过漫反射的光线"。
3. **暗角几乎没有效果**：椭圆遮罩没接输入时没有分辨率，模糊半径又是固定 400 像素。
   改为从画面取分辨率、按画面比例模糊。
4. **雨窗玻璃 IOR 用了 1.33（水）**，改为 1.5。另加 `thin_glass()`：单面窗玻璃不该折射，
   用菲涅尔混合"透明 + 反射"，窗外不变形、灯光能照进来。
5. **玻璃/水/冰在关闭焦散时会投下全黑阴影**，透过杯子看到的桌面是黑的。加 `shadow_pass()`，阴影光线可以带色穿过。
6. 部分 Poly Haven 布料（如 `book_pattern`）没有 `Diffuse` 贴图，只有 `col1/col2`；原来会静默变成白色。现在自动退到 `col1`，都没有就写警告。
7. 新增：`drop_mesh()` + `point_cloud_instances()`（几何节点实例化，几万颗水珠只占一份网格）、`lathe()`（旋转体：杯子、灯座）、`portal()`（窗户光门）。

## 素材（全部 Poly Haven，CC0）

| 类型 | 名称 | 用在 |
| --- | --- | --- |
| 模型 | `mid_century_lounge_chair` | 扶手椅 |
| 模型 | `side_table_01` | 小桌 |
| 模型 | `potted_plant_01` | 植物 |
| 模型 | `fancy_picture_frame_01` | 左墙画框（当前镜头里看不到） |
| 贴图 | `herringbone_parquet` | 人字拼木地板 |
| 贴图 | `painted_plaster_wall` | 墙面 |
| 贴图 | `walnut_veneer` | 木墙裙、窗台 |
| 贴图 | `poly_wool_herringbone` | 地毯 |
| 贴图 | `wool_boucle` | 毯子（格纹羊毛） |
| 贴图 | `rough_linen` | 灯罩亚麻 |
| 贴图 | `book_pattern` | 书的布面封皮 |

自己用脚本做的（不涉及外部素材）：房间、钢框落地窗、台灯（陶瓷灯座、亚麻灯罩、电线）、书、威士忌杯、威士忌、冰块、
杯壁水汽、桌上水印、窗上雨滴和水痕、窗外城市（楼、亮着的窗、路灯、车灯）、夜空。

没有用 HDRI：Poly Haven 的夜景 HDRI 都是街面高度拍的，`shanghai_bund` 里还有行人，违反"不出现人"的规定。
