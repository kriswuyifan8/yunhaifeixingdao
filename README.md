# 云海飞行岛（云端飞行队）

50 关横版飞行弹幕闯关游戏 · 5 个世界 · 手柄支持 · 音效 · 金币商店。

> 本仓库为妙搭（Miaoda）原版应用的静态导出版：画面、关卡、操作适配与原版完全一致。
> 云存档依赖妙搭后端，静态站改用浏览器本地存档（localStorage），进度保存在本机浏览器中。

**在线游玩：** https://kriswuyifan8.github.io/yunhaifeixingdao/

原版应用：https://chinabestwo.feishuapp.com/app/app_17k6f4yn43b

## 操作

- 移动：WASD / 方向键 / 鼠标 / 手柄左摇杆
- 清屏炸弹：空格 / 手柄 A 键
- 暂停：Esc / P / 手柄 Start
- 武器自动开火；手机端支持竖屏游玩与拖屏操控

## 技术

- React + Vite 构建（妙搭平台导出的生产构建产物）
- `index.html` 内置本地存档适配层：拦截存档 API（读档 / 战绩上报 / 购买 / 装备），以 localStorage 持久化
- `404.html` 提供 GitHub Pages SPA 深链回跳
