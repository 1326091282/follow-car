# follow-car

自主跟随小车 —— 项目资料仓库。

## 目录结构

| 路径 | 说明 |
| --- | --- |
| `docs/` | 项目文档 |
| `docs/agents/workspace.yaml` | 协作插件生成的工作区配置（后端选择），随仓库共享 |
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

仓库目前只包含文档与辅助脚本，小车本体代码、硬件资料待补充。
