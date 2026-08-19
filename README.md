# Game Hub

个人多游戏工作区的统一入口，用于记录项目地址、汇总 H5 游戏并生成统一发布包。大厅仓库只保存编排配置和发布脚本，各游戏与素材工具使用独立仓库维护，换电脑时按下方清单恢复即可。

## 项目索引

| 项目 | 功能 | 技术 / 运行方式 | 仓库地址 | 本地地址 |
| --- | --- | --- | --- | --- |
| Game Hub | 统一构建、聚合、预览和部署全部 H5 游戏 | Node.js；`npm run build && npm run serve` | [18355166248/game-hub](https://github.com/18355166248/game-hub) | <http://127.0.0.1:4173/> |
| 接住那只鹅 | 3D 物理休闲游戏，包含水果篮、古玩铺、池塘农场、甜品小镇四个主题和三档难度 | Cocos Creator 3.8.8；`./tools/build-web.sh` | [18355166248/catch-the-goose](https://github.com/18355166248/catch-the-goose) | <http://127.0.0.1:5185/> |
| 果果合成 | 移动端物理水果合成游戏，支持连击、成就、生涯记录和新手引导 | React + Phaser + Matter + Vite；`npm run dev` | [18355166248/fruit-merge-orchard](https://github.com/18355166248/fruit-merge-orchard) | 以 Vite 启动输出为准 |
| 仙途劫 | 竖屏动作 Roguelike，包含三章、功法构筑、首领战和终卷挑战 | Cocos Creator 3.8.8；`npm run build:web` | [18355166248/xianxia-roguelike](https://github.com/18355166248/xianxia-roguelike) | 通过 Creator 预览或 Game Hub 打开 |
| AI Asset Pipeline | 游戏素材切图、去背、缩放和 contact sheet 质检工具 | Python；`python src/run.py ...` | [18355166248/ai-asset-pipeline](https://github.com/18355166248/ai-asset-pipeline) | 命令行工具，无网页地址 |

线上游戏大厅地址目前未在仓库中固定；部署域名确定后，应同时更新本节与 `nginx-game-hub.conf.example`。

## 游戏开发规范

- [游戏开发 Playbook](docs/GAME_DEVELOPMENT_PLAYBOOK.md)：汇总物理、移动端状态机、资产契约、AI 生图切图、测试分层和发布门槛。
- [新游戏验证模板](docs/templates/NEW_GAME_VALIDATION.md)：新项目立项时复制为项目内的 `docs/validation.md`，持续记录风险 POC、单局竖切、真机、性能和真人样本。

新游戏默认按“风险 POC → 完整单局竖切 → 内容与成长 → 发布收口”推进。自动化通过、浏览器回归、真机通过和数据健康必须分别记录，不能互相替代。

## 工作区结构

以下目录必须保持同级，因为 `game-hub/games.config.json` 使用相对路径查找三个游戏：

```text
game-workspace/
├── game-hub/
├── catch-the-goose/
├── fruit-merge-orchard/
├── xianxia-roguelike/
└── ai-asset-pipeline/
```

Game Hub 最终发布目录固定为 `dist/`：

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

## 新电脑恢复

```bash
mkdir game-workspace
cd game-workspace

git clone git@github.com:18355166248/game-hub.git
git clone git@github.com:18355166248/catch-the-goose.git
git clone git@github.com:18355166248/fruit-merge-orchard.git
git clone git@github.com:18355166248/xianxia-roguelike.git
git clone git@github.com:18355166248/ai-asset-pipeline.git

cd game-hub
npm run build
npm run serve
```

首次恢复还需要：

- 安装 Node.js、npm、Git 和 GitHub SSH Key。
- 安装 Cocos Creator 3.8.8，并分别导入 `catch-the-goose/game/` 与 `xianxia-roguelike/`。
- 为 `fruit-merge-orchard` 执行 `npm install`。
- 使用素材工具前，在 `ai-asset-pipeline` 中执行 `python -m pip install -r requirements.txt`。
- `library/`、`temp/`、`dist/` 等生成目录无需跨电脑复制，按各项目 README 重新生成。

## 日常维护

- 新游戏使用独立 Git 仓库，放在 `game-workspace/` 下并与 `game-hub/` 同级。
- 在 `games.config.json` 登记游戏后，同步更新本 README 的项目索引和恢复命令。
- 各仓库分别提交、推送；Game Hub 不直接保存其他项目源码或构建缓存。
- 发布前执行 `npm run build`，确认三个游戏均能汇总到 `dist/games/`。

## 新增游戏

在 `games.config.json` 增加一项，提供唯一 `id`、展示信息、项目相对路径、构建命令和产物目录。打包脚本会把产物复制到 `dist/games/<id>/`，并拒绝包含 `/assets/...` 等域名根路径资源的包，避免多个游戏部署到同一域名后互相冲突。

## Nginx

`nginx-game-hub.conf.example` 包含静态文件、WASM MIME 和缓存配置。部署前替换域名和服务器目录。发布脚本使用 `rsync --delete`，务必把目标配置为游戏大厅专用目录，不能指向共享站点根目录。
