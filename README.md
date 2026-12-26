# UA-CMDet 课程项目

[English demo](https://fang181.github.io/ua-cmdet-project/) · [中文展示页](https://fang181.github.io/ua-cmdet-project/?lang=zh) · [原论文](https://doi.org/10.1109/TCSVT.2022.3168279) · [作者代码](https://github.com/SunYM2020/UA-CMDet) · [DroneVehicle](https://github.com/VisDrone/DroneVehicle)

本项目对 Sun、Cao、Zhu 和 Hu 的 IEEE TCSVT 2022 论文进行独立解读。原论文结果取自期刊版表 III 和表 V。本站的预测框、训练权重、逐图数据和视频来自课程补充实验。

## 运行网页

展示页默认使用英文。点击右上角的 **EN / 中文** 可切换页面、图表和视频的语言，当前场景与参数保持不变。中文链接带有 `?lang=zh`，可直接分享。

完整课程源码包解压后，直接用现代浏览器打开 `site/index.html`。页面无打包过程、CDN 和后端依赖。GitHub 公开仓库以 `site` 目录的内容为根目录，使用 main 分支的根目录发布。公开仓库中的 `experiment.zip` 提供实验脚本、训练权重和评测结果。

## 文件

- `site/index.html`、`language.js`、`style.css`、`app.js`、`mark.svg` 是双语网页、流程图、交互动画和标识的源码。
- `site/data.js` 包含展示样本、伪彩色查找表、旋转框与评测汇总。图像内嵌可避免本地文件跨域访问问题。
- `site/detection-en.mp4` 和 `site/detection.mp4` 分别为英文、中文演示视频，配套封面为 `poster-en.jpg` 和 `poster.jpg`。视频为 1440 × 810、24 fps、36 秒的无声演示，6 个片段逐一展示测试图像与预测结果。
- 完整课程源码包中的 `assets` 保存 7 对裁边后无损图像和逐场景模型输出。公开实验包可用下述命令从原始数据重建。
- `results` 保存两套模型参数、损失、JSON 指标、抽样清单及逐图计数。后缀 `_uniform` 表示等权对照。
- `experiment` 提供数据处理、训练、评估、网页数据导出、视频制作和一致性检查脚本。不附带整套数据集或论文 PDF。

## 重现实验

复现环境为 Python 3.10、PyTorch 2.5.0+cu118、RTX 4050 Laptop 6 GB。建议在独立环境先安装适用平台的 PyTorch 2.5.0，再安装其余依赖。缓存约需 6 GB。不同设备的数值和训练时间可能有差异。运行时会覆盖相应的结果文件，请在解压副本上执行。

按原始结构准备 DroneVehicle，其中 train、val、test 各自包含同名前缀的 img、imgr、label、labelr 目录，例如 `test/testimgr/00001.jpg` 与 `test/testlabelr/00001.xml`。在解压根目录依次执行，示例中的数据路径按实际位置替换。

```powershell
python -m pip install -r experiment/requirements.txt
python experiment/prepare.py "D:/datasets/DroneVehicle" cache
python experiment/train.py cache
python experiment/evaluate.py cache
python experiment/train.py cache --uniform
python experiment/evaluate.py cache --uniform
python experiment/export.py --dataset "D:/datasets/DroneVehicle" --cache cache
python experiment/verify.py
python experiment/video.py
```

使用已附权重时可跳过两条训练命令。只核对现有统计时直接执行 `python experiment/verify.py` 即可，无需下载数据集。完整课程源码包可直接执行 `python experiment/export.py` 与 `python experiment/video.py` 重建网页数据和视频。视频脚本默认生成中英文两个版本，可用 `--lang en` 或 `--lang zh` 单独生成一个版本。脚本默认读取 Windows 字体目录，也可通过 `--fonts` 指定字体目录。英文使用 segoeui.ttf 和 segoeuib.ttf，中文使用 msyh.ttc 和 msyhbd.ttc。

## 实验约定

- 固定随机种子 2022，从官方训练划分无放回抽 4,096 对。验证集 1,469 对做数据统计。测试集 8,980 对全量评测。裁去四周 100 px 的白边，在 640 × 512 上统计灰度小于 60 的比例 D。D 大于 0.45 时，光照权重为 1 − D，其余取 1。分组依据是暗像素比例，与具体拍摄时刻并不等同。
- 解析 XML 四边形和水平框，取凸包，剔除单点和零面积框。测试集 RGB 有 143,314 个有效框，红外有 159,614 个。对齐统计按论文逐红外框在 RGB 框中取最大多边形 IoU，不做类别限制与一对一约束。CSV 中 aligned50、aligned80、aligned90 表示达到各阈值的红外框数，zero 表示与所有 RGB 框无交集。
- 训练把五类车合并为一类，缩放至 320 × 256，用双主干和三个中心点头代替论文的 ResNet-FPN 与 RoI Transformer。训练标注取最小外接旋转矩形，中心落在有效画面内才参与训练。同一网格保留最后写入的目标。用无交集近似缺失，双向补框权重均取 0.1，部分重叠且未达到 0.8 的 RGB 回归权重为最大 IoU 乘光照权重。红外原框和融合原框取 1。对照组仅将所有前景回归权重设为 1，补框和分类监督保持不变。AdamW 采用 OneCycleLR，最大学习率 0.003，批量 32，12 轮，随机水平和垂直翻转。
- 按分支提取最多 100 个局部峰值，过滤 0.05 以下的候选。普通合并使用三路原始分数，IA-NMS 先按图调整 RGB 分数，使用同样的 0.05 分数下限和 0.1 旋转框 NMS 阈值。测试以原始红外有效标注为基准，按降序匹配最大 IoU 目标，要求 IoU 严格大于 0.5 且目标未匹配。AP50 是所有保留候选的精度包络积分。逐图 TP、FP 使用 0.35 阈值，FN 为 gt 减 TP。
- 单类 AP50 无法直接和原文五类 mAP 比较。单个种子的简化实验也不足以判断论文方法在其他结构上的因果效果。逐图展示的 7 个样本是为说明效果和失败情形挑选的，汇总统计覆盖整个测试集。

## 署名

样本及标注来自 Yiming Sun、Bing Cao、Pengfei Zhu、Qinghua Hu 的 DroneVehicle，仅作课程研究和方法说明。论文题名为 *Drone-Based RGB-Infrared Cross-Modality Vehicle Detection Via Uncertainty-Aware Learning*，IEEE Transactions on Circuits and Systems for Video Technology, 32(10), 6700–6713, 2022。请按[数据集作者的说明](https://github.com/VisDrone/DroneVehicle)获取并引用原始数据。
