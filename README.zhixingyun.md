# 智星云：Paperclip 端口映射维护

本实例按“云端固定内网端口，公网地址变化后手动更新”的方式维护，不依赖域名。

## 当前访问地址

本次记录的映射为 **外网 26170 → 云端内网 8800**。

| 线路 | 在自己电脑浏览器中打开 |
| --- | --- |
| 移动 | http://223.109.239.11:26170 |
| 电信 | http://223.127.171.168:26170 |

进入 chief 对话：在上述地址后添加 `/A/chats/chief`。

这些公网 IP 和外网端口以智星云控制台最新显示的内容为准。`127.0.0.1` 是访问者自己的电脑，不能用它代替云端公网地址。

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

## 每次云端重启或映射变化后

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

本说明仅维护当前实例的公网映射和访问配置，不通过关闭主机检查或放行所有主机来解决地址变化。
