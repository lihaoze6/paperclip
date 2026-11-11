# 智星云：Paperclip 端口映射维护

本实例不依赖域名。推荐在自己的 Windows 电脑通过 SSH 隧道访问：浏览器地址固定，云端重启后只需复制控制台最新的 SSH 登录命令。下文也保留直接使用公网映射的维护方法。

## 推荐：Windows 本机启动 SSH 隧道

Paperclip 服务、数据库和智能体继续运行在云服务器上，自己的电脑只运行 SSH 客户端。访问链路为：自己的浏览器 → `http://localhost:18800` → SSH 加密隧道 → 云端 `127.0.0.1:3100`。

### 首次准备

1. 从本仓库下载 [Connect-Paperclip.cmd](scripts/zhixingyun/Connect-Paperclip.cmd) 和 [Connect-Paperclip.ps1](scripts/zhixingyun/Connect-Paperclip.ps1)，放在自己电脑的**同一个文件夹**。在 GitHub 文件页面使用 **Download raw file**，不要将网页另存为脚本。也可下载仓库 ZIP 后使用其中的 `scripts/zhixingyun` 文件夹。
2. 在 Windows PowerShell 中运行 `ssh -V`，确认已安装 OpenSSH 客户端。若找不到 `ssh`，在 Windows“设置 → 应用 → 可选功能”中安装 **OpenSSH 客户端**。
3. 不需要在自己电脑安装 Node.js、Paperclip 或启动数据库，也不需要管理员权限。`.cmd` 仅为本次 PowerShell 进程设置执行策略，不修改系统全局策略。

### 每次启动（包括云端重启后）

1. 打开智星云控制台的 **SSH 连接**，复制当前可用线路的 **SSH 登录命令**，例如 `ssh vipuser@当前SSH地址 -p 当前SSH端口`。复制实际命令，不要复制密码；SSH 地址/端口和网页端口映射是不同的。
2. 在自己电脑双击 `Connect-Paperclip.cmd`。脚本会读取剪贴板中的新地址和端口，无需编辑文件。也支持 `ssh -p 端口 账户@地址` 格式；若剪贴板不是有效命令，会提示粘贴命令。
3. 首次连接会显示服务器指纹，请核实后确认。随后在 SSH 提示处输入该账户的密码，输入时不显示字符。脚本不会读取、保存或自动填写密码。
4. 隧道连通且 Paperclip 健康检查成功后，自动打开 **<http://localhost:18800>**。若三分钟内未能自动打开，完成登录后可手动打开此地址。连接 GitHub 时也始终使用这个地址；回环 HTTP 地址满足 Paperclip 浏览器登录的地址要求。
5. **保持命令窗口打开**。关掉窗口或按 Ctrl+C 会断开隧道。云端重启后，旧连接会断开；重新复制最新地址并双击脚本即可。

通过隧道访问时，无需因公网 SSH IP 变化修改 Paperclip 的主机白名单或网页端口转发配置。`localhost:18800` 只有隧道连接期间可用。脚本只提取账户、主机和端口，不执行剪贴板命令，也不保存连接信息；支持智星云常见的 IPv4/主机名 SSH 命令。

如果需要手动指定命令或更换已占用的本机端口，可在脚本所在文件夹的 PowerShell 中执行：

```powershell
.\Connect-Paperclip.cmd -SshCommand "ssh vipuser@当前SSH地址 -p 当前SSH端口" -LocalPort 18801
```

此时访问 `http://localhost:18801`。添加 `-NoBrowser` 可关闭自动打开浏览器。

### SSH 隧道排查

| 现象 | 处理方法 |
| --- | --- |
| `Local port ... is in use` | 关闭之前的隧道窗口，或使用上面的 `-LocalPort` 参数；脚本不会结束其他程序 |
| SSH 连接超时或被拒绝 | 重新复制控制台的 SSH 登录命令，确认云端已启动；另一条线路也可重试，不要使用网页映射端口 |
| `Permission denied` | 核对复制命令的账户以及对应 SSH 密码；密码由原生 SSH 处理 |
| `REMOTE HOST IDENTIFICATION HAS CHANGED` | 脚本使用固定主机别名 `paperclip-zhixingyun`，使公网地址变化时仍校验同一台机器的密钥。仅地址变化不会触发此错误；先核实是否重建了云主机及新指纹，不要关闭主机密钥检查 |
| 登录成功但网页无法打开 | 保持隧道窗口，查看是否有连接云端 `127.0.0.1:3100` 失败的提示，并在云端检查 `paperclip-local.service` 是否运行 |
| 关闭隧道后网页无法刷新 | 重新运行脚本连接；收藏的网址保持 `http://localhost:18800` |

### 脚本验证

脚本使用 Windows PowerShell 5.1 兼容语法。仓库内的无依赖测试可在 Windows PowerShell 或 PowerShell 7 中运行：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\zhixingyun\Connect-Paperclip.Tests.ps1
```

测试覆盖最新地址解析、端口边界、额外命令/参数拒绝、隧道参数和本机端口占用。它不会读取剪贴板、尝试登录云主机或打开浏览器。

## 备选：直接访问当前公网网页映射

本次记录的映射为 **外网 26170 → 云端内网 8800**。

| 线路 | 在自己电脑浏览器中打开 |
| --- | --- |
| 移动 | http://223.109.239.11:26170 |
| 电信 | http://223.127.171.168:26170 |

进入 chief 对话：在上述地址后添加 `/A/chats/chief`。

这些公网 IP 和外网端口以智星云控制台最新显示的内容为准。未建立上述 SSH 隧道时，`127.0.0.1` 只代表访问者自己的电脑，不能用它代替云端公网地址。公网普通 HTTP 地址无法用于 Paperclip 的 GitHub 浏览器登录，应使用上述 SSH 隧道地址。

## 云端固定配置

访问链路：自己的电脑 → 智星云公网 IP:外网端口 → 云端 8800 → Paperclip 127.0.0.1:3100。

| 用途 | 配置或位置 |
| --- | --- |
| Paperclip 服务 | `paperclip-local.service` |
| Paperclip 内部监听 | `127.0.0.1:3100` |
| 映射端口监听 | `paperclip-port-8800.socket`，`0.0.0.0:8800` |
| 转发服务 | `paperclip-port-8800.service`，转发至 `127.0.0.1:3100` |
| 转发单元配置 | `/etc/systemd/system/paperclip-port-8800.socket`、`/etc/systemd/system/paperclip-port-8800.service` |
| 实例配置 | `/var/lib/paperclip-local/instances/default/config.json` |
| 部署的前端资源 | `/opt/paperclip-local/source/server/ui-dist` |
| 源码工作区 | `/root/projects/paperclip` |

Paperclip 和转发 socket 均应启用开机启动。转发 service 由 socket 按需启动；尚未有人访问时，不必单独要求它处于 running 状态。

## 直接访问公网时：每次云端重启或映射变化后

### 1. 记录控制台最新映射

在智星云控制台查看：公网 IP、外网端口、对应的内网端口。

优先使用映射到 **8800** 的那一项，保持应用内部的 3100 和转发监听的 8800 不变。

- **只有外网端口变化**：更新浏览器访问链接即可，白名单不包含端口。
- **公网 IP 变化**：还需更新下述主机白名单，并重启 Paperclip。
- **IP 和端口都没变**：一般无需修改配置，检查服务是否自动启动即可。

### 2. 公网 IP 变化时更新白名单

以下操作在云服务器上以 root 执行；普通账户需加 `sudo`。

先备份配置，再编辑配置文件中的 `server.allowedHostnames`：

```sh
cp -a /var/lib/paperclip-local/instances/default/config.json \
  "/var/lib/paperclip-local/instances/default/config.json.backup.$(date +%Y%m%d-%H%M%S)"
sudoedit /var/lib/paperclip-local/instances/default/config.json
```

例如，当前允许的公网 IP 是：

```json
"allowedHostnames": [
  "223.109.239.11",
  "223.127.171.168"
]
```

改为控制台本次显示的公网 IP。这里只填 IP，不填 `http://`、端口或路径；不要把整份配置替换成上面的片段。保留其他配置及仍需使用的白名单条目；确认不用的旧公网 IP 可以删除。

保存后重启应用，已有数据库、智能体和模型连接继续保留：

```sh
systemctl restart paperclip-local.service
```

不要为更新端口映射重新 onboard、清空数据库或重建智能体。

### 3. 检查并恢复转发

```sh
systemctl is-active paperclip-local.service
systemctl is-active paperclip-port-8800.socket
systemctl is-enabled paperclip-local.service
systemctl is-enabled paperclip-port-8800.socket
```

若开机启动未启用或服务未启动：

```sh
systemctl enable --now paperclip-local.service paperclip-port-8800.socket
```

如果选择了映射到其他内网端口的项，例如 8801，需要将 socket 配置里的 `ListenStream` 同步改为 `0.0.0.0:8801`。先停止旧监听，再修改和重新加载：

```sh
systemctl stop paperclip-port-8800.service paperclip-port-8800.socket
sudoedit /etc/systemd/system/paperclip-port-8800.socket
systemctl daemon-reload
systemctl start paperclip-port-8800.socket
```

单元文件名可以继续保留 `paperclip-port-8800`，实际监听端口由 `ListenStream` 决定；后续检查时使用修改后的实际端口。

### 4. 验证访问

先在云端检查转发后的服务健康状态：

```sh
python3 - <<'PY'
import json
import urllib.request
opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
with opener.open('http://127.0.0.1:8800/api/health', timeout=5) as response:
    result = json.load(response)
print(result.get('status'), result.get('bootstrapStatus'))
PY
```

预期输出：`ok ready`。如果已将内网监听改成其他端口，修改验证命令里的 8800。

然后在自己的电脑浏览器打开 **`http://最新公网IP:最新外网端口`**，不要使用云服务器的 `127.0.0.1`。部署前端后可按 Ctrl+F5 强制刷新。

服务器从内部回访自己的公网映射可能超时；这不能代替自己电脑上的外网访问验证。健康检查正常也不代表首页的主机白名单已经配置正确。

## 常见现象

| 页面或错误 | 应检查的内容 |
| --- | --- |
| `This hostname is not allowed for this Paperclip instance` | 公网请求已到应用；将当前公网 IP 加入实际实例配置的 `server.allowedHostnames`，重启应用 |
| 浏览器连接超时或连接被拒绝 | 控制台公网 IP/端口是否最新，是否对应实际监听的内网端口，socket 和应用是否启动 |
| `crypto.randomUUID is not a function` | 检查是否仍加载旧版前端；本实例聊天及智能体设置流程已加入普通 HTTP 兼容处理，先强制刷新 |
| 消息保存但智能体不回复 | 检查智能体是否启用、模型连接及运行日志；消息发送成功不等于智能体运行成功 |

本说明维护当前实例的 SSH 隧道、公网映射和访问配置，不通过关闭主机检查或放行所有主机来解决地址变化。
