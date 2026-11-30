# nextcloud-local 阶段性交接（2026-11-17）

## 状态与用户约束

用户要求先阶段性结束，切换模型后继续。**现在暂停实现和联调，尚未完成验收。**

- 严格按已确认计划做 `nextcloud-local`，不改变其他模块的业务行为。
- Nextcloud 协议、认证、配置、消息、恢复和交互代码放在适配器自己的目录。
- 采用官方 Webhook 入站、Bot API 出站；不要改成持续长轮询。
- Docker 到宿主机的回调转发只属于 nextcloud-local，只允许当前 endpoint 的回调路径，不做通用代理，不开放整个 Paperclip。
- 首版文字闭环与补拉；不做附件、云盘、日历或部门群指令模式。
- 启动、手动重连或下一次回调时补拉；单纯断网后无新回调，不保证立即自动补齐。
- 用户选择的实际联调目标：公司「测试群」、Agent chief、Nextcloud 会话先仅加入 admin（另有必要的技术读取账号）。
- 遇到影响范围或行为的不明确问题及时问用户。未授权创建子代理，本轮没有使用子代理。

## 工作区与部署

源码工作区：`/root/projects/paperclip`，起点 HEAD `690a8fafba`。开始时无未提交改动，现有改动均来自本轮。没有提交、推送或创建 PR。

实际运行副本：`/opt/paperclip-local/source`，原版本标识 `35d41f1`。并没有把整个当前仓库升级过去。对比发现本次涉及后端基线一致，UI 有已有本地化修改；部署脚本只应用接入增量并保留 UI 本地化。

- 服务：`paperclip-local.service`；端口 127.0.0.1:3100；local_trusted。
- Node：`/opt/paperclip-local/bin/node`；默认 PATH 没有 node/pnpm。
- 服务通过 TSX loader 启动 `server/dist/index.js`，共享 workspace 包仍指向 src。
- Nextcloud：`/root/projects/nextcloud`，官方 Nextcloud 34.0.6 / Talk 24.0.8；官方核心与 Talk 完整性校验通过。
- Nextcloud 仍仅绑定 127.0.0.1:8080；没有修改 Nextcloud 核心源码或员工部门权限。

已经部署接入源码、72 个相关 server 编译产物、保留本地化的 UI 构建，并重启 Paperclip；健康检查通过。服务自动应用新增迁移。版本字符串仍保留原部署版本，不能把它误当成补丁未部署。

回滚资料：

- `/tmp/paperclip-nextcloud-local-deploy-backup/manifest.json` 记录原文件是否存在，目录中有被改文件的原始副本，包含源码和 server 产物。
- 原 UI：`/opt/paperclip-local/source/ui/dist.pre-nextcloud-local`。
- `/tmp/prepare-nextcloud-local-deploy.py`：以原仓库基线为依据，逐块保留部署 UI 定制后应用源码。**已执行，不要直接重跑 --apply；补丁已存在，原始匹配条件会变。**
- `/tmp/deploy-nextcloud-local-artifacts.py`：已执行，不能未经检查再次覆盖现有备份。
- 原始健康检查有自动 DB 备份，部署前最近一次约为北京时间 22:37。

## 已实现内容

核心目录 `server/src/services/chat-channels/nextcloud-local/`：

- `client.ts`：只访问本机 HTTP Nextcloud，读取历史、会话、Bot features，验证原始 Webhook 签名，按当前 Talk 实现签署出站消息；不跟随重定向。
- `adapter.ts`：Chat SDK 适配器，company/endpoint 隔离 CAS 状态、首次游标锚定、持久化回调与待处理 ID、按历史顺序入站、游标推进、稳定 publication referenceId、发送不确定结果保护。
- `setup.ts`：本平台凭据验证、Bot identity 与回调 URL 的关联验证、会话资源发现、重连身份保持检查。
- `recovery-work.ts`：接入既有 coordinator/scheduler，启动/配置/回调驱动补拉，结束后安静；临时错误保留重试义务，401/403/404 转 attention。
- `interactions.ts`：发布带引用的文字问题/普通确认，按人隔离草稿，调用现有 canonical 问答/确认及当前授权检查；受治理动作保留原审批路径。
- 3 个测试文件覆盖客户端、持久化/补拉/发送、回答解析。

其他改动均为必要注册、类型、能力、数据库约束、Apps 定义和设置界面衔接；具体清单以 `git status` / diff 为准。

- 新 migration：`0441_adorable_tombstone.sql`，只扩展 chat_endpoints 和 chat_external_principals 的 provider CHECK。
- 新 `0441_snapshot.json`；按仓库规则删去最旧 `0436_snapshot.json`，保留最新五个。
- Apps 数据源：`scripts/app-definition-overrides/nextcloud-local.json`；已用现有生成器更新目录。
- 光/暗图标原样复制自本地签名 Talk 包，来源记录在文档。
- 新 UI 组件 `ui/src/pages/apps/chat/NextcloudLocalConnectStep.tsx`；名称显示 nextcloud-local。
- 初始化和清理脚本：`scripts/nextcloud-local/setup.mjs` / `cleanup.mjs`。
- 使用说明：`doc/connections/NEXTCLOUD-LOCAL.md`；README 与问题覆盖索引有对应记录，未宣称完成真实 Q01–Q11 认证。

## 实际已创建的资源

- 公司：`077993a0-dde7-4739-a754-59de4bb4a05e`（测试群）
- Agent：`f364b72d-9991-458a-b2b5-f787c184a9cd`（chief）
- endpoint：`09c2bf6d-b4bb-4689-bf82-1bd810317f1a`
- 专用 Talk 房间：`acm3ioxy`；页面 `http://127.0.0.1:8080/call/acm3ioxy`
- 技术读取账号按脚本命名 `paperclip-f364b72d`，未加入员工部门组。
- 资源清单：`/root/projects/nextcloud/.paperclip-nextcloud-local/resources.json`。
- 专用 Compose override：`/root/projects/nextcloud/compose.paperclip-nextcloud-local.json`。
- 专用 Nginx 仅监听 Nextcloud Docker 网关地址的 39101 端口，转发该 endpoint 的 nextcloud-local POST 回调到本机 3100。
- 凭据在现有 Paperclip vault，资源清单不含密码。不要打印 .env、应用密码、Bot secret 或身份确认 token。

初始化脚本已成功运行，连接状态最后为 verifying。真实回调已返回 202，且消息进入共享持久化 delivery；admin 已通过现有 link-intent / confirm API 绑定到当前 local-board 用户。

真实联调任务：`CMP-2`，issue ID `82c29e56-1e71-4246-a040-45d5d60d5c8d`。
会话 ID `14f3fc4d-4497-4dcb-96c0-af510da5677e`。
最后只读检查：issue.status=in_progress，但 executionRunId=null；没有将它标为成功。

发现用测试脚本快速重复发送 discovery 后立刻绑定，会使尚未完成 admission 的第二条 discovery 在当前有效授权下建任务，因此任务标题是 discovery 文本；真实固定文本请求已作为后续消息入站。后续负向验证应等待未绑定消息完成过滤再绑定，避免混淆测试边界。

## 当前首要阻塞：Bot API 成功响应是 null

真实投递暴露了单测 fixture 与实际 API 的差异，**尚未修复**：

- 本地 `custom_apps/spreed/lib/Controller/BotController.php` 的 sendMessage 最后明确返回 `new DataResponse(null, Http::STATUS_CREATED)`（约 232 行）。
- `NextcloudLocalClient.send()` 当前仍把 `ocs.data` 当作完整 TalkMessage 解析，因此真实 HTTP 201 / data:null 会抛 ZodError。
- 发送前已保存 uncertain receipt，因此不会盲目重复发送，但共享 publication 被标为 delivery_unknown。
- 日志中一条受影响 publication：`f0f1c11c-1eb6-43da-8abe-75d448d4b74e`。
- **不能把这个错误当作 Nextcloud 没有收到消息，也不要直接 retry_anyway**。应该先按稳定 referenceId 查询指定房间的历史，确认已发送消息与 ID，再完成既有发布状态。
- 修复方向：适配器本地正确接受官方 201/null 成功响应，通过 referenceId 和历史读取确定 message ID；不确定时继续保持 delivery_unknown。补一个真实响应形状的回归测试。不要修改共享发送语义或其他平台。
- 真实完整 Agent 回传、问答、重启补拉、浏览器验收尚未通过，不能宣称集成已完成。

## 已有验证证据与环境限制

通过：

- `/tmp/nextcloud-local-tests.log`：6 个文件，157 个测试通过，包括 3 个新适配器测试文件、共享 Apps 目录、现有生命周期和 Chat SDK 适配器回归。
- 新适配器最初 18 项 + 问答解析 5 项已通过；这些单测未覆盖 201/null，必须补。
- 低内存 server 类型检查通过；随后完整 server 编译也通过，日志 `/tmp/nextcloud-local-server-build.log`。
- 保留部署副本本地化的 UI Vite 构建通过，日志 `/tmp/nextcloud-local-ui-build.log`；临时构建 `/tmp/paperclip-nextcloud-local-ui-dist` 已部署。
- 迁移编号和安全检查通过。
- `node scripts/check-app-brand-assets.mjs` 通过。
- 真实签名回调、admin 身份发现与 canonical 身份绑定、任务创建通过。

尚未全绿的已有基线/工具问题：

- UI typecheck 仅剩未修改 `OnboardingWizard.tsx:289` 的两处 gateway possibly undefined；没有按本次任务修它。
- token gates 全仓库存在 75 项颜色、31 项 arbitrary value 既有违规；新组件没有被列为违规。日志 `/tmp/nextcloud-local-token-gates.log`。不要因此扩大修复范围。
- pnpm 未安装，`agent-preflight` 已尝试，先因缓存权限、提权后因 pnpm ENOENT 失败。下载官方 pnpm 的尝试超时，未安装或改系统包管理器。
- 为验证，直接使用现有 Node、TSX、TypeScript、Vitest 工具。没有运行完整 pnpm verify 或 CI，也没有 PR。
- 最初 server typecheck 因 TS7 多线程被 OOM 终止；改用 --singleThreaded 后通过。
- 本工作区 Runner 未构建；已逐文件核对安装副本的 Runner 全部 tracked inputs，差异为 0，才复用其 dist 到本工作区。没有修改 Runner 源码或重建 Rust。
- 仓库源文件原有 CRLF；为保持小 diff 保留原换行。检查空白可用 `git -c core.whitespace=cr-at-eol diff --check`。

常用验证命令（环境没有 node PATH）：

```sh
PATH=/opt/paperclip-local/bin:$PATH node node_modules/.pnpm/typescript@7.0.2/node_modules/typescript/bin/tsc --singleThreaded --noEmit -p server/tsconfig.json
PATH=/opt/paperclip-local/bin:$PATH node --import ./cli/node_modules/tsx/dist/loader.mjs packages/db/src/check-migration-numbering.ts
PATH=/opt/paperclip-local/bin:$PATH node --import ./cli/node_modules/tsx/dist/loader.mjs packages/db/src/check-migration-safety.ts
```

Vitest 入口在 `node_modules/.pnpm/vitest@5.0.3_*/node_modules/vitest/vitest.mjs`，使用 --maxWorkers=1。

## 下一阶段顺序

1. 先检查当前工作区和部署状态，不要清掉已有改动或重跑初始化创建重复资源。
2. 修复本地 Bot 201/null 响应处理，补回归；核对已发送的 referenceId 后按已有流程恢复 unknown publication。
3. 仅同步这次修复到部署副本并重新验证；避免用整个仓库覆盖已安装的 UI 本地化。
4. 完成 chief 固定文本回复、问答与确认、权限负向场景、暂停/重连、停机消息重启补拉和不重复建任务的真实验证。
5. 验证专用回调代理拒绝其他路径/方法，空闲后无持续补拉；检查脚本幂等与失败恢复、清理流程。
6. 做浏览器设置/连接页面验证。环境有 Firefox 和 `/tmp/geckodriver`，没有 Python selenium；已有 `/tmp/nextcloud-browser-session.json` / WebDriver HTTP helper 可参考，先检查会话是否仍有效。不要未经检查覆盖现有浏览器会话。
7. 最终复核只包含计划内变更，记录验证限制。当前没有提交/PR，不要报告 CI 已通过。

注意：`/tmp/verify-paperclip-nextcloud-local.mjs` 是内部临时验证脚本，已改成只观察 message 290 的既有请求，**不再负责初始化或绑定**。它曾两次因测试脚本本身的问题误报（使用了公开 API 不返回的 externalId 字段；把正常 HTTP304 当错误），实际回调/身份绑定已通过。不要把这些误报当作产品回归。

## 2026-11-18 续作结果

首要阻塞已修复并部署：

- `client.ts` 接受部署版 Talk Bot API 的 `HTTP 201 + ocs.data:null` 成功响应。
- `adapter.ts` 在该响应下按稳定 `referenceId` 读取有限历史确认消息 ID；无法确认时保留
  `uncertain` 收据并继续返回 `delivery_unknown`，不自动重发。
- 新增真实响应形状与历史核对回归测试；`nextcloud-local` 3 个测试文件共 26 项通过，
  server 类型检查通过。

真实联调结果：

- 已核对 Nextcloud 消息 `291` 的 `reference_id` 与发布
  `f0f1c11c-1eb6-43da-8abe-75d448d4b74e` 的 SHA-256 一致，随后通过既有
  `retry_anyway` 流程放行队列。
- 固定文本回复通过：消息 `292/293`。
- 文字问答通过：问题 `294`，无效回复 `297`，有效回复 `300`，interaction 状态
  `answered`，结果为 `blue`。
- 普通确认通过：确认 `301`，接受 `304`，interaction 状态 `accepted`。
- 暂停/重连通过：暂停期间 `/status` 未入站；重连保持同一 Bot/reader/room 身份，
  启动补拉处理该消息并回复 `306/308`。
- 停机补拉通过：停机期间发送 `/status`（消息 `307`），重启后补拉并回复 `308`，
  未重复建任务。
- 重连后真实回复通过：消息 `309` 触发回复 `RECONNECT-OK`（working `310`，最终
  `311`），随后 `/test` 将 endpoint 恢复为 `active`、setup `complete`。
- 专用回调代理负向通过：正确路径 GET 返回 403，其他路径 POST 返回 404，无签名
  正确路径 POST 返回 401。
- 空闲 30 秒内 cursor、pending、delivery 与 endpoint 活动时间均未变化，未观察到
  持续补拉。
- 未绑定身份负向已有真实证据：首次未绑定 admin 的消息被 filtered，错误为
  `External identity must be linked to a Paperclip account`。

最终状态：

- endpoint `09c2bf6d-b4bb-4689-bf82-1bd810317f1a` 为 `active`，setup `complete`，
  health `Connected`。
- Nextcloud 状态 cursor `309`，pending 为空；该 endpoint 的 publication 为 12 条
  published、3 条 cancelled，delivery 为 5 条 processed、1 条 filtered。

剩余限制：

- 浏览器截图验收仍被环境阻塞：没有 X server，Firefox headless 无法渲染
  （`RenderCompositorSWGL failed mapping default framebuffer`）。已静态确认部署 UI
  bundle 包含 nextcloud-local 组件；未宣称完成浏览器视觉验收。
- 未宣称完成 Q01–Q11 全量认证或附件/云盘/日历能力；这些不在首版范围。
