$ErrorActionPreference = 'Stop'
. "$PSScriptRoot/Connect-Paperclip.ps1"

function Assert-Equal($Actual, $Expected, $Message) {
    if ($Actual -cne $Expected) { throw "${Message}: expected '$Expected', got '$Actual'" }
}

foreach ($command in @(
    'ssh vipuser@223.109.239.11 -p 26120',
    'ssh -p 26120 vipuser@223.109.239.11',
    'ssh.exe vipuser@223.109.239.11 -p26120',
    "  ssh`t-p`t26120`tvipuser@223.109.239.11`r`n"
)) {
    $endpoint = ConvertFrom-CloudSshCommand $command
    Assert-Equal $endpoint.Destination 'vipuser@223.109.239.11' 'Destination'
    Assert-Equal $endpoint.Port 26120 'SSH port'
}
$endpoint = ConvertFrom-CloudSshCommand 'ssh root@new-cloud.example -p 65535'
Assert-Equal $endpoint.Destination 'root@new-cloud.example' 'Changed endpoint'
Assert-Equal $endpoint.Port 65535 'Maximum port'
Assert-Equal (ConvertFrom-CloudSshCommand 'ssh vipuser@host').Port 22 'Default SSH port'
Assert-Equal (ConvertFrom-CloudSshCommand 'ssh vipuser@host -p1').Port 1 'Minimum port'

# Clipboard text must never become shell code or extra OpenSSH options.
foreach ($command in @(
    '', 'not an SSH command', 'ssh -p', 'ssh user@host -p',
    'ssh user@host -p 0', 'ssh user@host -p 65536',
    'ssh user@host -p 999999999999999999999', 'ssh user@host -p -1',
    'ssh user@host -p +22', 'ssh user@host -p 22 -p23',
    'ssh user@host other@host', 'ssh user@host;whoami',
    'ssh user@host | whoami', 'ssh user@host && whoami',
    'ssh $(whoami)@host', 'ssh `whoami`@host',
    'ssh -oProxyCommand=whoami user@host', 'ssh -R 22:host:22 user@host',
    "ssh user@host`nwhoami", 'ssh user@host password', 'ssh user@-host'
)) {
    $rejected = $false
    try { $null = ConvertFrom-CloudSshCommand $command } catch { $rejected = $true }
    if (-not $rejected) { throw 'Accepted unsupported clipboard input.' }
}

$endpoint = ConvertFrom-CloudSshCommand 'ssh vipuser@new-cloud.example -p 26121'
$arguments = @(Get-PaperclipSshArguments $endpoint 18801)
Assert-Equal ($arguments -join ' ') '-N -T -L 127.0.0.1:18801:127.0.0.1:3100 -p 26121 -o ExitOnForwardFailure=yes -o ServerAliveInterval=30 -o ServerAliveCountMax=3 -o HostKeyAlias=paperclip-zhixingyun vipuser@new-cloud.example' 'Forwarding arguments'

# An occupied local port must fail, rather than opening some other local service.
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 0)
$listener.Start()
$testPort = $listener.LocalEndpoint.Port
try {
    $rejected = $false
    try { Assert-LocalPortAvailable $testPort } catch { $rejected = $true }
    if (-not $rejected) { throw 'Accepted a port that is already in use.' }
} finally {
    $listener.Stop()
}
Assert-LocalPortAvailable $testPort

Write-Host 'PASS: endpoint parsing, command injection rejection, forwarding arguments, and occupied-port handling.'
