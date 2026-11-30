# Workturn 简体中文审校记录

基线为官方 `629281b1e8` 与本地 Workturn 的现有词库。本记录覆盖已核对使用场景的文案。自动扫描用于找出疑似问题，定稿以界面上的实际含义为准。

## 定时任务、触发方式和执行记录

| 产品 | 可比界面和用语 | 对 Workturn 的参考 |
| --- | --- | --- |
| [飞书项目](https://www.feishu.cn/hc/zh-CN/articles/383808395295) | 自动化菜单中的「定时任务」，周期性创建周报任务或检查数据 | 用户能理解从时间表自动启动一份新任务 |
| [Microsoft Planner](https://support.microsoft.com/zh-cn/planner/recurring-tasks-in-planner) | 「定期任务」「重复」，每次实例可单独跟踪 | 把保存的安排与单次结果分开 |
| [Notion](https://www.notion.com/zh-cn/help/guides/automate-work-repeating-database-templates) | 「重复模板」「重复任务」，模板按频率生成新条目 | 保存的配置和生成的条目是两个对象 |
| [云效 Projex](https://help.aliyun.com/zh/yunxiao/user-guide/what-is-project-collaboration-1) | 「自动化规则」「任务自动分配」 | 工具权限配置里使用「分配给任务」而非「指定给问题」 |
| [PingCode](https://docs.pingcode.com/blog/tool/22107.html) | 「定时触发器」「手动触发器」「执行动作」 | 计划形态与启动方式分开展示 |
| [GitHub Actions](https://docs.github.com/zh/actions/concepts/workflows-and-actions/workflows) | 「工作流」及事件、手动、时间表触发 | 只在界面明确指运行时加「运行」 |

Workturn 的相关上下文是定时任务列表、执行工作区的运行记录、移动文件夹后的提示，以及选择工具权限适用对象。保留已存在的导航叫法「定时任务」。将这些界面上的「例行程序」统一到导航叫法，将一次执行的回退名称写为「定时任务运行」。移动提示保留移动的含义，选择器使用命令式短语。Grok 连接设置里的 Routine 单独处理。

## Grok 的请求验证与发送

| 产品 | 可比界面和用语 |
| --- | --- |
| [GitHub](https://docs.github.com/zh/webhooks/testing-and-troubleshooting-webhooks) | Webhook 测试、失败的传递、重新传递 |
| [Gitea](https://docs.gitea.com/zh-cn/usage/repository/webhooks/) | 测试、投递和重放，以及接收端验证 |
| [Azure DevOps](https://learn.microsoft.com/zh-cn/azure/devops/service-hooks/services/webhooks?view=azure-devops) | 发送事件、测试连接后的通知 |
| [GitLab](https://docs.gitlab.com/user/project/integrations/webhooks/) | 近期请求和接收端响应，操作名为 Resend Request |
| [Bitbucket](https://support.atlassian.com/bitbucket-cloud/kb/troubleshoot-webhooks/) | 通过请求和响应历史判断失败，符合条件时重新发送 |
| [Power Automate](https://learn.microsoft.com/zh-cn/power-automate/fix-connection-failures) | 连接故障、检查运行历史和重新启用流程 |

Workturn 的 Grok 连接先发送验证请求并保存绑定对应的确认回执。验证通过提示用「已验证 Grok 可以接收请求并返回确认」。已确认请求遭拒时，按钮用「重新发送」，正文提示先检查 Grok 流程，首次设置页进一步指明 URL 和密钥。这些短句替换「例行往返核实」「重试拒绝的交货」等直译，并保留原来的错误和重试条件。

## 职责看板首批入口

- 对照上述六个产品的组织视图、分组或筛选、归属及运行概念。Workturn 的 Area 是个人职责分组，译为「领域」。Responsibility 是长期管的工作结果，译为「职责」。看板描述里的 Bar 评价事情做得怎样，译为「衡量标准」。主页搜索、筛选和添加按钮跟随对应操作，分组名仍允许用户自行输入。
- 数值与达标含义另外对照[飞书 OKR](https://www.feishu.cn/hc/zh-CN/articles/360049067622)和 [PingCode 的目标线与阈值](https://docs.pingcode.com/academy/ys1vgif19azl41pss706cljh)。Workturn 支持达标、区间或是非标准，界面选用覆盖这些类型的「衡量标准」。

## 尚待人工核对

断开连接、导入激活、权限范围、模型错误和职责详情的剩余句子仍需结合各自界面逐项审校。自动扫描记录的英文和疑似异常项是排查线索，产品名、用户输入和第三方名称可能合理保留。

## 职责看板第二批：新增文案接入

这一批梳理了职责、领域和衡量标准相关的新增文案，并补上了组件漏接的部分词条。后续浏览器走查还发现了定时任务页和导航上的英文文案。

### 关键术语决策

| 英文 | 采用译法 | 依据 |
| --- | --- | --- |
| Area | 领域 | 飞书项目「空间/分组」、Notion 数据库分组、PingCode「模块」都不如「领域」贴合"个人长期关注的范围"这一语义；避免与 Project（项目）冲突 |
| Responsibility | 职责 | 云效、PingCode 的「我负责的」列表用「负责」；「职责」比「责任」更强调长期承担，与"要长期保证的结果"一致 |
| Bar | 衡量标准 | 飞书 OKR 的「衡量标准」、PingCode 目标线的「达成标准」；不用「度量衡」（那是计量单位体系） |
| Metric | 指标 | 全行业通用；不用「度量」以免与 Bar 混淆 |
| Routine | 定时任务 | 沿用导航既有叫法；飞书项目、PingCode 自动化菜单同名词 |
| Automation | 自动化 | GitHub Actions、Power Automate、飞书项目一致 |
| Reading | 读数 | 仪表盘/监控类产品的通用叫法（Grafana、云监控） |
| Target / Threshold | 目标值 / 阈值 | 飞书 OKR、PingCode、Azure Monitor 一致 |
| Let go | 放手 | 与「删除」「归档」区分：不再负责但保留历史 |
| At risk / On track / Behind | 有风险 / 进展正常 / 落后 | 飞书项目、Asana、Microsoft Planner 的状态词 |

禁用译法：例行程序、度量衡、进口制剂、送货、仓库雇员。

### 保留英文的情形

以下内容按界面语境判断为应当保留原文，不做翻译：产品名（GitHub、Codex、Claude CLI、OpenCode）、命令与代码片段（`pnpm install && pnpm dev`、`--output-format stream-json`、`.paperclip/worktrees`）、文件名（`AGENTS.md`、`SKILL.md`）、协议/字段标识（`operator.admin`、`secret.create`）、占位格式（`YYYY-MM-DDTHH:mm:ss.sssZ`、`<timestamp>`）、版本号（`OpenCode 1.18.34`）。

### 校验关卡

1. `source-keys.test.ts`：每个 `t()`/`uiT()`/`UiMessage` 引用的 key 都必须在 `en.json` 中存在。
2. `locale-validation.test.ts`：两份词库叶子键集合相等，占位符集合一致，无 HTML/脚本注入，长度不超过英文 2 倍。
3. 独立脚本：按 `camelCase(英文)+"_"+sha256(英文)[:10]` 反推每条英文原文，逐条核对哈希，确保词条内容与 key 严格对应。
4. 术语与禁用词扫描；纯 ASCII 残留按上下文人工判定。
5. UI 类型检查与生产构建。

## 2026-11-30 界面复审

### 定时任务、运行记录与职责入口

| 产品 | 核对的界面用语及对应语境 |
| --- | --- |
| [飞书项目](https://www.feishu.cn/content/5x7idv1f) | 「定时任务」「规则运行频率」对应计划设置与定时触发 |
| [Microsoft Planner](https://support.microsoft.com/zh-cn/planner/recurring-tasks-in-planner) | 「定期任务」「重复」用于重复配置，每次生成的任务独立跟踪 |
| [Notion](https://www.notion.com/zh-cn/help/database-templates) | 「重复数据库模板」按频率生成独立条目 |
| [云效 Projex](https://help.aliyun.com/zh/yunxiao/user-guide/project-settings/) | 「自动化规则」中分别配置触发事件、执行条件和执行动作 |
| [GitHub Actions](https://docs.github.com/zh/actions/how-tos/manage-workflow-runs/manually-run-a-workflow) | 「手动运行工作流」区分配置与当前执行 |
| [Power Automate](https://learn.microsoft.com/zh-cn/power-automate/get-started-logic-flow) | 「按计划运行任务」与「运行历史记录」分别表示触发与记录 |

- Workturn 的「定时任务」沿用已有导航名称，指保存的可重复执行配置。相关操作有「新建定时任务」「运行定时任务」「重复周期」和「最近运行」。手动、API、Webhook 等入口按各自触发方式写，运行后生成的任务称为「执行任务」。
- 「查看所有执行任务」链接已按定时任务来源筛选。列表的空状态、搜索栏、创建和编辑对话框及审计记录使用同一套术语。
- Grok Bot 配置中的 Routine 是 Grok 侧的 Webhook 流程。保存按钮准确说明正在保存流程配置，指引保留 Grok 界面上的「Webhook URL」。Workturn 自己的触发器设置仍使用「定时任务」。
- 实验功能、侧栏和职责页统一使用「职责看板」。关闭时恢复「概览」，功能说明明确已建的领域和职责会保留。

### 导入来源与仓库

| 产品 | 核对的界面用语及对应语境 |
| --- | --- |
| [GitHub](https://docs.github.com/zh/repositories/working-with-files/using-files/downloading-files-from-github) | 区分仓库、克隆和 ZIP 文件 |
| [Gitee](https://blog.gitee.com/2019/10/11/github-gitee-organization/) | 选择 GitHub 仓库并导入到指定组织 |
| [Gitea](https://docs.gitea.com/zh-cn/next/help/faq/) | 从 GitHub 迁移仓库，导入时分别处理来源和目标路径 |
| [极狐 GitLab](https://docs.gitlab.cn/docs/jh/ci/ci_cd_for_external_repos/) | 使用「外部仓库」表示已有代码来源 |
| [Azure Repos](https://learn.microsoft.com/zh-cn/azure/devops/repos/git/import-git-repository?view=azure-devops) | 使用「导入存储库」，来源通过克隆 URL 指定 |
| [云效 Codeup](https://help.aliyun.com/zh/yunxiao/user-guide/import-the-three-party-code-base-through-the-web-page) | 区分第三方代码库、平台地址和具体导入入口 |

- 公司导入页可选 GitHub 仓库或本地文件。「选择 ZIP 文件」打开文件选择器，提示说明需要直接从 Workturn 导出的压缩包。执行工作区中的仓库地址也同样使用「仓库」。
- 同批去掉了智能体设置、列表连接词和任务阻塞提示中混入的无关财务文字。任务阻塞提示保留数量参数，同时根据界面语言显示任务名称。

### Railway SSH 与运行配置

| 产品 | 核对的用语及对应语境 |
| --- | --- |
| [GitHub Codespaces](https://docs.github.com/zh/codespaces/developing-in-a-codespace/using-github-codespaces-with-github-cli) | 通过 SSH 连接到代码空间 |
| [GitLab](https://docs.gitlab.com/user/ssh/) | 区分 SSH 密钥对、公钥和私钥 |
| [Render](https://render.com/docs/ssh) | 将公钥添加到账号后连接到服务实例 |
| [Fly.io](https://docs.fly.io/flyctl/cmd/fly_ssh_console) | SSH 控制台面向运行应用的虚拟机 |
| [Heroku](https://devcenter.heroku.com/articles/exec) | SSH 连接到运行应用的 Dyno |
| [Google Compute Engine](https://docs.cloud.google.com/compute/docs/connect/standard-ssh?hl=zh-cn) | 区分 SSH 客户端、公钥和连接目标 |

- [Railway 官方文档](https://docs.railway.com/cli/ssh)将产品名写作 Railway。界面使用「容器访问」「SSH 密钥对」「公钥」「私钥」与「主机密钥」，保留 `known_hosts` 和 `ssh.railway.com`。删除操作提示仍保留 Workturn 连接与 Railway 侧公钥两步。
- 项目工作区的高级 JSON 设置使用「服务」「作业」「端口」和「就绪检查」。这些词对应界面同一块的 `kind`、`port` 和 `readiness` 字段。

### 验证记录

- 隔离验证使用基于 `629281b1e8` 的候选源码副本、Linux、Node.js 24.11.0、Chromium 和新建的嵌入式 PostgreSQL 数据库。浏览器通过本地看板身份访问 127.0.0.1。
- 新建组织后能重新打开向导并续接到智能体步骤。语言设置可切换并在导航后保留。定时任务列表与创建对话框、ZIP 导入入口、职责看板开关与添加领域对话框均使用预期文案。浏览器未记录页面异常。职责页复测使用了关闭自动运行的临时智能体，避免首次引导覆盖控件。
- 前三次脚本超时分别由语言字段定位、精简工作区隐藏经典运行标签、空职责看板的入口与首次引导造成。改用实际布局中的控件后，五项浏览器检查通过。此次检查覆盖入口和表单，定时任务实际触发、ZIP 文件导入、衡量标准保存和 Railway 外部连接仍未验证。
- 中文与英文词库各有 11,157 条叶子键。国际化、语言切换、定时任务表单、Webhook 指引、职责看板和 Railway 权限面板的 46 项专项测试通过。UI 类型检查和生产构建通过。增量验证被候选版上游同步既有的 SDK 输入登记过期拦截，最终提交仍需运行仓库验证和 CI。

## 实验功能页逐句审校

| 同类产品 | 参考用语与写法 |
| --- | --- |
| [VS Code](https://code.visualstudio.com/docs/configure/settings#_feature-lifecycle) | 设置页区分 Experimental、Preview、Stable。实验阶段明示功能可能更改或移除。 |
| [GitHub](https://docs.github.com/zh/get-started/using-github/exploring-early-access-releases-with-feature-preview) | 「功能预览」列表为每项功能提供简短说明及独立开关，明确是按个人账号启用。 |
| [GitLab](https://docs.gitlab.com/administration/feature_flags/) | 区分功能开关的默认状态、管理员范围与生产使用建议。 |
| [Jira Cloud](https://support.atlassian.com/jira-cloud-administration/docs/enable-and-disable-beta-features/) | 保留 Beta 阶段名称，并在管理页明确哪些用户可以启用或关闭。 |
| [Microsoft Power Apps](https://learn.microsoft.com/zh-cn/power-apps/maker/canvas-apps/working-with-experimental-preview) | 把试验和预览分开，标明默认状态、随时变更或移除，以及生产限制。 |
| [Azure DevOps](https://learn.microsoft.com/en-us/azure/devops/project/navigation/preview-features?view=azure-devops) | 区分个人和组织范围的预览开关。 |
| [Google Chrome](https://support.google.com/chrome/answer/16552482?hl=zh-Hans) | 使用「实验性功能」及「启用或停用」，用更改、失效、移除说明风险。 |
| [Claude](https://support.claude.com/zh-CN/articles/11175166-%E4%BD%BF%E7%94%A8%E8%BF%9C%E7%A8%8B-mcp-%E5%BC%80%E5%A7%8B%E4%BD%BF%E7%94%A8%E8%87%AA%E5%AE%9A%E4%B9%89%E8%BF%9E%E6%8E%A5%E5%99%A8) | 将 MCP 入口称为「连接器」，分开写服务器地址、身份验证和授权条件。 |
| [Dify](https://docs.dify.ai/zh/cloud/use-dify/workspace/tools) | 在工作区的「工具」中区分 MCP 服务、工具及应用对工具的调用。 |

| 界面区域 | 逐句核对时保留的含义 |
| --- | --- |
| 页头、面包屑、两种侧栏与提示框 | 入口统一为「实验功能」，开关区为「功能开关」。提示明确需手动启用、兼容性无保证、功能可能更改或失效，以及关键业务和生产流程的限制。 |
| 经典工作区、收件箱、快捷键、精简界面 | 分清个人界面偏好和实例级开关。注明跨公司范围、共享本地管理身份、标准工作区与经典工作区的差别，并分别说明提交和换行的按键。 |
| 职责看板、内置智能体、案例、决策、首个任务计划、环境、外部链接、文件预览 | 用标题标明功能对象。描述补足入口位置、覆盖范围或生效对象。案例、职责看板分别说明关闭后保留的数据。 |
| Beta 版技能、状态卡、状态摘要 | 保留 Beta 阶段、关闭后恢复默认正式版及保留版本固定设置。分别说明状态卡和状态摘要的开关联动、保留数据和修订记录。 |
| 聊天与记忆连接器、Google Workspace、Grok Bot、Muse、OpenAI Dot、Paperclip Runner | 保留品牌及协议名称。分别核对关闭后隐藏入口、既有连接继续运行、阻止新任务或调用等不同后果。保留 HTTPS、身份验证及用量可用性的条件。 |
| Cloud 首次运行体验、MCP Tasks、Antigravity 协作 | 区分试运行的模型连接时机、应用后台任务、智能体协作。保留 MCP Tasks 适用条件及避免重复启动的说明。Antigravity 继续明确本地登录、自动批准和沙盒边界。 |
| 开发者模式、隔离工作区、工作树自动运行和即将停用选项 | 用「已启用」「未生效」描述实际状态，保留工作树生效时间与复制实例的限制。对旧版功能明确移除计划，并区分经典任务界面与经典工作区。 |
| 加载、保存失败、托管标签与开关读屏名称 | 使用中文说明正在做什么、哪一步失败、设置由谁管理。读屏名称指出对应功能，错误仍保留服务端返回的诊断详情。 |

截图中旧版的「助理联络员(MCP)」建议定为「连接外部助手（MCP）」。候选版上游提交 `904c01d1a3` 已将该功能移出实验页，`702368ffaf` 也已将 GitHub 审查机器人移出实验页。审校补齐这两张旧版卡片的词条，但没有把开关加回候选版。候选版的「应用后台任务（MCP Tasks）」用于跟踪耗时的应用操作。

隔离 Chromium 验收检查了 100 段可见标题及说明、36 个开关的简体中文读屏名称，以及英文页面与已有的英文读屏名称。国际化和语言切换的 21 项测试及 UI 类型检查通过。云端托管、隐藏功能与工作树专属状态按源码审校，本次浏览器运行使用默认的自托管配置。
