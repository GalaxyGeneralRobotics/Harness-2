# Harness² 公众号宣传稿预览（promo-preview 分支）

公众号推文《无人在环：让 AI 智能体自己为机器人搭建 Harness，最难精细操作任务登顶，真机零样本部署》的排版预览页。

本分支是独立的孤立分支，与 `main`（项目主页）没有共同历史，不参与项目主页发布；两边互不链接，请勿合并进 `main`。

## 打开

在线直接访问（经 htmlpreview.github.io 渲染本分支，无需克隆）：
https://htmlpreview.github.io/?https://github.com/galaxygeneralrobotics/Harness-2/blob/promo-preview/index.html

本地打开：

```bash
git clone -b promo-preview --single-branch git@github.com:galaxygeneralrobotics/Harness-2.git harness2-promo-preview
cd harness2-promo-preview
```

- 直接用浏览器打开 `index.html` 即可（视频、图片均为相对路径）。
- 需要拖动视频进度时，运行 `python3 src/serve.py 18802 .`，再访问 http://127.0.0.1:18802/ 。

## 改稿

编辑 `src/article_source.md`，运行 `python3 src/build.py` 重新生成 `index.html`。`media/` 为推文用到的视频、图片和 GIF，`media/posters/` 为视频封面帧。
