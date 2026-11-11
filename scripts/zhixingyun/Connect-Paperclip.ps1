[CmdletBinding()]
param(
    [string]$SshCommand,
    [ValidateRange(1024, 65535)]
    [int]$LocalPort = 18800,
    [switch]$NoBrowser
)

Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'

function ConvertFrom-CloudSshCommand {
    param([Parameter(Mandatory = $true)][string]$Command)

    # Parse data only. Never execute clipboard text or accept arbitrary SSH flags.
    $tokens = [regex]::Split($Command.Trim(), '\s+')
    if ($tokens.Count -lt 2 -or $tokens[0] -notmatch '^ssh(?:\.exe)?$') {
        throw 'Expected an SSH login command, for example: ssh vipuser@host -p 26120'
    }

    $destination = $null
    $port = 22
    $hasPort = $false
    for ($i = 1; $i -lt $tokens.Count; $i++) {
        $token = $tokens[$i]
        if ($token -eq '-p' -or $token -cmatch '^-p[0-9]+$') {
            if ($hasPort) { throw 'Specify the SSH port only once.' }
            $hasPort = $true
            if ($token -eq '-p') {
                $i++
                if ($i -ge $tokens.Count) { throw 'The SSH port is missing.' }
                $portText = $tokens[$i]
            } else {
                $portText = $token.Substring(2)
            }
            if ($portText -notmatch '^[0-9]+$' -or
                -not [int]::TryParse($portText, [ref]$port) -or
                $port -lt 1 -or $port -gt 65535) {
                throw 'The SSH port must be between 1 and 65535.'
            }
        } elseif ($token -cmatch '^[A-Za-z_][A-Za-z0-9_.-]*@[A-Za-z0-9][A-Za-z0-9.-]*$') {
            if ($null -ne $destination) { throw 'Specify exactly one SSH destination.' }
            $destination = $token
        } else {
            throw 'Unsupported input. Copy only the SSH login command from the cloud console.'
        }
    }
    if ($null -eq $destination) { throw 'The SSH account and host are missing.' }
    return [pscustomobject]@{ Destination = $destination; Port = $port }
}

function Get-PaperclipSshArguments {
    param($Endpoint, [int]$Port)
    return @(
        '-N', '-T', '-L', "127.0.0.1:${Port}:127.0.0.1:3100",
        '-p', [string]$Endpoint.Port,
        '-o', 'ExitOnForwardFailure=yes',
        '-o', 'ServerAliveInterval=30',
        '-o', 'ServerAliveCountMax=3',
        '-o', 'HostKeyAlias=paperclip-zhixingyun',
        $Endpoint.Destination
    )
}

function Assert-LocalPortAvailable {
    param([int]$Port)
    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
    try {
        $listener.Server.ExclusiveAddressUse = $true
        $listener.Start()
    } catch {
        throw "Local port $Port is in use. Close the previous tunnel, or use -LocalPort with another port."
    } finally {
        $listener.Stop()
    }
}

function Start-PaperclipTunnel {
    param([string]$Command, [int]$Port, [switch]$SkipBrowser)
    if ($env:OS -ne 'Windows_NT') { throw 'Run this launcher on your Windows computer.' }
    $ssh = Get-Command ssh.exe -CommandType Application -ErrorAction SilentlyContinue
    if ($null -eq $ssh) { throw 'Install OpenSSH Client in Windows Optional Features, then try again.' }

    if ([string]::IsNullOrWhiteSpace($Command)) {
        try {
            $Command = Get-Clipboard -Raw
            $endpoint = ConvertFrom-CloudSshCommand -Command $Command
        } catch {
            # Do not print invalid clipboard contents: they may contain a password.
            $Command = Read-Host 'Paste the latest SSH login command from the cloud console'
            $endpoint = ConvertFrom-CloudSshCommand -Command $Command
        }
    } else {
        $endpoint = ConvertFrom-CloudSshCommand -Command $Command
    }
    Assert-LocalPortAvailable -Port $Port
    $sshArguments = @(Get-PaperclipSshArguments -Endpoint $endpoint -Port $Port)
    $url = "http://localhost:$Port"
    Write-Host "Connecting to $($endpoint.Destination), SSH port $($endpoint.Port)."
    Write-Host 'Confirm the server fingerprint if prompted, then enter your SSH password (typing is hidden).'
    Write-Host "Paperclip: $url"
    Write-Host 'Keep this window open. Press Ctrl+C to disconnect.'

    $browserJob = $null
    try {
        if (-not $SkipBrowser) {
            $browserJob = Start-Job -ArgumentList $Port, $url -ScriptBlock {
                param($ListenPort, $BrowserUrl)
                Add-Type -AssemblyName System.Net.Http
                $handler = [System.Net.Http.HttpClientHandler]::new()
                $handler.UseProxy = $false
                $client = [System.Net.Http.HttpClient]::new($handler)
                $client.Timeout = [TimeSpan]::FromSeconds(2)
                try {
                    # Wait for authentication and a real Paperclip response, not just an open port.
                    $deadline = [DateTime]::UtcNow.AddMinutes(3)
                    while ([DateTime]::UtcNow -lt $deadline) {
                        try {
                            $body = $client.GetStringAsync("http://127.0.0.1:$ListenPort/api/health").GetAwaiter().GetResult()
                            $health = ConvertFrom-Json -InputObject $body
                            if ($health.status -eq 'ok') {
                                Start-Process $BrowserUrl
                                return
                            }
                        } catch { }
                        Start-Sleep -Seconds 1
                    }
                } finally {
                    $client.Dispose()
                    $handler.Dispose()
                }
            }
        }
        # Native foreground SSH owns password entry and normal host-key verification.
        & $ssh.Source @sshArguments
        if ($LASTEXITCODE -ne 0) { throw "SSH exited with code $LASTEXITCODE. Check the latest SSH address and login credentials." }
    } finally {
        if ($null -ne $browserJob) {
            Stop-Job -Job $browserJob
            Remove-Job -Job $browserJob -Force
        }
    }
}

# Dot-sourcing loads the functions for tests without touching the clipboard or network.
if ($MyInvocation.InvocationName -ne '.') {
    try {
        Start-PaperclipTunnel -Command $SshCommand -Port $LocalPort -SkipBrowser:$NoBrowser
    } catch {
        Write-Error $_
        exit 1
    }
}
