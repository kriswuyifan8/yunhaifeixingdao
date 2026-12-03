# 云海飞行岛 · 横版飞行弹幕闯关游戏

横版飞行弹幕闯关网页游戏：五十关航线、5 个世界主题、Boss 战、金币商店与机型强化、手柄支持，全部画面与音效由代码实时生成，无任何外部美术素材。

**在线游玩：** https://kriswuyifan8.github.io/yunhaifeixingdao/

> 本仓库为妙搭（Miaoda）应用「横版飞行弹幕闯关游戏」的原版代码导出，画面、关卡、操作与妙搭原版完全一致。
> 妙搭原版地址：https://chinabestwo.feishu.cn/page/Cj8Imo8QndFdEaaSjcMcGlIwnFb

## 操作

- 移动：WASD / 方向键 / 鼠标 / 手柄左摇杆
- 炸弹：空格 / 手柄 A 或 X
- 暂停：P / 手柄 Start；M 静音
- 武器自动开火；支持手机触屏

## 结构

- `index.html` — 游戏页面
- `js/` — 游戏逻辑（9 个模块：档案 / 音效 / 美术 / 实体 / Boss / 数据 / 界面 / 手柄 / 主循环）
- `css/` — 样式

存档保存在浏览器 localStorage（键 `yhd-profile-v2`），无后端依赖。
