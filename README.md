# follow-car

自主跟随小车 —— 项目资料仓库。

## 目录结构

| 路径 | 说明 |
| --- | --- |
| `Hardware/` | 硬件资料入口：按“板 → 版本”组织，每个版本独立目录 |
| `Hardware/uwb-node-board/` | UWB 节点板；`v1.0/` 已投板，`v1.1/` 规划中 |
| `Hardware/main-controller/` | 主控板；`v1.0/` 选型/引脚方案，原理图未开始 |
| `Hardware/GLOSSARY.md` | 硬件上下文术语表 |
| `lceda-cli/` | 嘉立创 EDA 自动化脚本与设计过程证据（V1.0 板） |
| `docs/` | 项目文档 |
| `docs/agents/workspace.yaml` | 协作插件生成的工作区配置（后端选择），随仓库共享 |
| `docs/archive/` | 已被取代的方案/草案，仅作决策记录 |
| `GLOSSARY-MAP.md` | multi-context 术语入口 |
| `mattskills-使用总结.md` / `.xmind` | mattskills 工作流使用笔记 |
| `scripts/` | 辅助脚本 |
| `scripts/gh-auth-login.sh` | 一次性 GitHub CLI 登录向导（带系统代理自动探测） |

## 环境要求

- 已安装并登录 [GitHub CLI](https://cli.github.com/)：`gh auth status` 应显示 `Logged in to github.com`。
- 能访问 `github.com`。若机器通过本地代理上网，`gh` 与 `git` **都不会**读取 Windows 系统代理设置，需自行导出：

  ```bash
  export HTTPS_PROXY=http://127.0.0.1:7890
  export HTTP_PROXY=http://127.0.0.1:7890
  export NO_PROXY=localhost,127.0.0.1
  ```

## 现状

- 节点板 V1.0：已投板（2026-11-28），待回板；设计档案与问题表见 GitHub [#1 UWB 节点板 V1 设计](https://github.com/1326091282/follow-car/issues/1)。
- 主控板 V1：选型完成（STM32F407VGT6），原理图未开始；设计任务见 GitHub [#12 主控板 V1 设计](https://github.com/1326091282/follow-car/issues/12)。
- 议题只保留以上两张硬件设计票；后续按实际出现的问题再开票，不再按打样/bring-up/验收阶段拆票。
