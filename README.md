# 天际小城

一款在手机浏览器里玩的 3D 城建模拟游戏，玩法参考《都市：天际线》。

在线试玩：https://dushixiaozhen.github.io/tianji-xiaocheng/

## 进度

- [x] 第 1 步：曲线修路、自动路口、桥梁、岛屿地图
- [x] 第 2 步：分区、建筑生长、水电
- [x] 第 3 步：车辆寻路和堵车
- [x] 第 4 步：公共交通
- [x] 第 5 步：公共服务和污染
- [x] 第 6 步：经济预算和解锁地块
- [x] 第 7 步：山地、高架立交、隧道、环岛
- [x] 第 8 步：市民个体（姓名、年龄、家、工作）、产业链、更多建筑样式
- [x] 第 9 步：行人、天气、新手任务、成就

## 文件

- `sim.js`：模拟层（路网、分区、建筑、水电、经济），不涉及画面
- `index.html`：3D 画面和触屏操作（three.js）

## 联机版（自己的服务器）

在服务器上运行一条命令即可安装或更新（需要 Linux + systemd）：

```
curl -fsSL https://dushixiaozhen.github.io/tianji-xiaocheng/server/install.sh | bash
```

装好后打开 `http://服务器IP:8080`，在菜单 → 联机里注册。功能：账号登录、云存档、排行榜、参观朋友的城市。数据在 `/opt/tianji/data.db`。
