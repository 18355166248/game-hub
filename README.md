# Game Hub

统一构建、汇总和发布工作区内的 H5 游戏。最终发布目录固定为 `dist/`：

```text
dist/
├── index.html
├── games.json
└── games/
    ├── catch-the-goose/
    ├── fruit-merge-orchard/
    └── xianxia-roguelike/
```

## 常用命令

```bash
# 逐个重新构建游戏，然后生成统一发布包
npm run build

# 不重新构建游戏，直接汇总各项目已有产物
npm run package

# 本地预览 http://127.0.0.1:4173/
npm run serve

# 同步到服务器专用目录
npm run deploy -- user@server:/var/www/game-hub/
```

两个 Cocos 项目构建需要本机安装 Cocos Creator 3.8.8。`catch-the-goose` 构建时还要求编辑器已打开该项目，防止 CLI 生成空壳包。

## 新增游戏

在 `games.config.json` 增加一项，提供唯一 `id`、展示信息、项目相对路径、构建命令和产物目录。打包脚本会把产物复制到 `dist/games/<id>/`，并拒绝包含 `/assets/...` 等域名根路径资源的包，避免多个游戏部署到同一域名后互相冲突。

## Nginx

`nginx-game-hub.conf.example` 包含静态文件、WASM MIME 和缓存配置。部署前替换域名和服务器目录。发布脚本使用 `rsync --delete`，务必把目标配置为游戏大厅专用目录，不能指向共享站点根目录。
