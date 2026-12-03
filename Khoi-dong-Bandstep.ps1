param(
    [Parameter(Position = 0)]
    [ValidateSet('Enable', 'Start', 'Stop', 'Disable', 'Remove', 'Status', 'Run')]
    [string] $Action = 'Status',
    [string] $NodePath
)

$ErrorActionPreference = 'Stop'
$taskName = 'Bandstep IELTS'
$owner = [System.Security.Principal.WindowsIdentity]::GetCurrent()
$projectPath = $PSScriptRoot
$scriptPath = $PSCommandPath
$serverPath = Join-Path $projectPath 'serve.mjs'
$powerShellPath = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
$scriptHostPath = Join-Path $env:SystemRoot 'System32\wscript.exe'
$backgroundPath = Join-Path $projectPath 'Bandstep-Background.js'
$legacyArgumentPattern = '* -File "' + [WildcardPattern]::Escape($scriptPath) + '" Run -NodePath *'
$backgroundArgumentPattern = '//B //NoLogo "' + [WildcardPattern]::Escape($backgroundPath) + '" "' + [WildcardPattern]::Escape($scriptPath) + '" "*"'
$projectBytes = [Text.Encoding]::UTF8.GetBytes($projectPath.ToUpperInvariant())
$sha256 = [Security.Cryptography.SHA256]::Create()
try {
    $projectKey = [BitConverter]::ToString($sha256.ComputeHash($projectBytes)).Replace('-', '')
} finally {
    $sha256.Dispose()
}
$stopEventName = 'Local\BandstepIELTS-' + $owner.User.Value + '-' + $projectKey
$port = 4173
if ($env:BANDSTEP_PORT -and (-not [int]::TryParse($env:BANDSTEP_PORT, [ref] $port) -or $port -lt 1 -or $port -gt 65535)) {
    throw 'BANDSTEP_PORT phai la so nguyen tu 1 den 65535.'
}
$address = "http://127.0.0.1:$port/"

function Get-BandstepTask {
    $task = Get-ScheduledTask -TaskPath '\' -TaskName $taskName -ErrorAction SilentlyContinue
    if ($task) {
        $principal = [string] $task.Principal.UserId
        if ($principal -notmatch '^S-1-') {
            $principal = ([Security.Principal.NTAccount]::new($principal)).Translate([Security.Principal.SecurityIdentifier]).Value
        }
        $actions = @($task.Actions)
        $legacy = $actions[0].Execute -eq $powerShellPath -and $actions[0].Arguments -like $legacyArgumentPattern
        $background = $actions[0].Execute -eq $scriptHostPath -and $actions[0].Arguments -like $backgroundArgumentPattern
        if ($principal -ne $owner.User.Value -or $task.Principal.LogonType -ne 'Interactive' -or
            $task.Principal.RunLevel -ne 'Limited' -or $actions.Count -ne 1 -or
            $actions[0].WorkingDirectory -ne $projectPath -or (-not $legacy -and -not $background)) {
            throw 'Da co tac vu trung ten Bandstep IELTS. Hay kiem tra trong Task Scheduler.'
        }
    }
    return $task
}

function Get-BandstepIdentity {
    $node = Get-Command node.exe -CommandType Application | Select-Object -First 1
    $description = & $node.Source --no-warnings $serverPath --describe-instance
    if ($LASTEXITCODE -ne 0) { throw 'Khong the nhan dien phien ban Bandstep cua thu muc nay.' }
    return $description | ConvertFrom-Json
}

function Get-BandstepHealth($Identity) {
    try {
        $health = Invoke-RestMethod -Uri ($address + 'api/health') -TimeoutSec 2 -MaximumRedirection 0
        if ($health.service -eq $Identity.service -and $health.instance -eq $Identity.instance) {
            return $health
        }
    } catch {
        # The server may still be starting, or the port may belong to another application.
    }
}

function Show-Status {
    $task = Get-BandstepTask
    if ($task) {
        $info = Get-ScheduledTaskInfo -InputObject $task
        Write-Output "Task Scheduler: $($task.State), ket qua gan nhat: $($info.LastTaskResult)."
    } else {
        Write-Output 'Chua dang ky tu khoi dong.'
    }
    $health = Get-BandstepHealth (Get-BandstepIdentity)
    if ($health) {
        $mode = if ($health.managedStartup) { 'chay nen' } else { 'chay thu cong' }
        Write-Output "Bandstep $mode tai $address (PID $($health.pid))."
        return
    }
    Write-Output "Chua xac nhan duoc may chu Bandstep phien ban hien tai tai $address"
}

function New-BandstepTaskAction {
    $node = Get-Command node.exe -CommandType Application -ErrorAction Stop | Select-Object -First 1
    & $node.Source -e "if (typeof require('node:crypto').argon2 !== 'function') process.exit(1)"
    if ($LASTEXITCODE -ne 0) { throw 'Bandstep can Node.js 24.7.0 hoac moi hon.' }

    if (-not [IO.File]::Exists($backgroundPath) -or -not [IO.File]::Exists($scriptHostPath)) {
        throw 'Khong tim thay trinh khoi dong nen cua Bandstep.'
    }
    $arguments = '//B //NoLogo "{0}" "{1}" "{2}"' -f $backgroundPath, $scriptPath, $node.Source
    return New-ScheduledTaskAction -Execute $scriptHostPath -Argument $arguments -WorkingDirectory $projectPath
}

function Install-BandstepTask {
    $taskAction = New-BandstepTaskAction
    $trigger = New-ScheduledTaskTrigger -AtLogOn -User $owner.Name
    $principal = New-ScheduledTaskPrincipal -UserId $owner.Name -LogonType Interactive -RunLevel Limited
    $settings = New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -ExecutionTimeLimit ([TimeSpan]::Zero) `
        -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable `
        -RestartCount 3 -RestartInterval ([TimeSpan]::FromMinutes(1))
    Register-ScheduledTask -TaskPath '\' -TaskName $taskName -Action $taskAction -Trigger $trigger -Principal $principal `
        -Settings $settings -Description 'Bandstep IELTS local server for this Windows account (127.0.0.1).' | Out-Null
}

function Request-BandstepStop([bool] $WasRunning = $false) {
    $deadline = [DateTime]::UtcNow.AddSeconds(20)
    $waitForEventUntil = [DateTime]::UtcNow.AddSeconds(4)
    do {
        $event = $null
        if ([Threading.EventWaitHandle]::TryOpenExisting($stopEventName, [ref] $event)) {
            try { [void] $event.Set() } finally { $event.Dispose() }
            break
        }
        if ((Get-BandstepTask).State -ne 'Running' -and (-not $WasRunning -or [DateTime]::UtcNow -ge $waitForEventUntil)) { return }
        Start-Sleep -Milliseconds 250
    } while ([DateTime]::UtcNow -lt $deadline)
    do {
        $event = $null
        if (-not [Threading.EventWaitHandle]::TryOpenExisting($stopEventName, [ref] $event) -and
            (Get-BandstepTask).State -ne 'Running') { return }
        if ($event) { $event.Dispose() }
        Start-Sleep -Milliseconds 250
    } while ([DateTime]::UtcNow -lt $deadline)
    throw 'Bandstep chua dung xong. Hay kiem tra Status va thu lai.'
}

function Start-BandstepTask {
    $task = Get-BandstepTask
    if (-not $task -or $task.State -eq 'Disabled') {
        throw 'Hay dung Enable de bat che do tu khoi dong.'
    }
    if ($task.State -ne 'Running') {
        Start-ScheduledTask -InputObject $task
    }
    $identity = Get-BandstepIdentity
    $deadline = [DateTime]::UtcNow.AddSeconds(12)
    do {
        $health = Get-BandstepHealth $identity
        if ($health.managedStartup) {
            Write-Output "Bandstep dang chay nen tai $address (PID $($health.pid))."
            return
        }
        if ($health) {
            Write-Output "Bandstep dang chay thu cong tai $address. Hay dong cua so cu roi dung Start de chay nen."
            return
        }
        Start-Sleep -Milliseconds 250
    } while ([DateTime]::UtcNow -lt $deadline)
    throw "Bandstep chua san sang tai $address. Hay kiem tra Status va .bandstep-data\autostart-error.log."
}

function Run-Bandstep {
    if (-not $NodePath -or -not [IO.File]::Exists($NodePath)) { throw 'Khong tim thay node.exe da dang ky.' }
    $created = $false
    $event = [Threading.EventWaitHandle]::new($false, [Threading.EventResetMode]::AutoReset, $stopEventName, [ref] $created)
    if (-not $created) {
        $event.Dispose()
        return 0
    }

    $process = $null
    $stdout = $null
    $stderr = $null
    $started = $false
    try {
        $logDirectory = Join-Path $projectPath '.bandstep-data'
        [void] [IO.Directory]::CreateDirectory($logDirectory)
        $stdout = [IO.FileStream]::new((Join-Path $logDirectory 'autostart-output.log'), 'Create', 'Write', 'ReadWrite', 1)
        $stderr = [IO.FileStream]::new((Join-Path $logDirectory 'autostart-error.log'), 'Create', 'Write', 'ReadWrite', 1)
        $start = [Diagnostics.ProcessStartInfo]::new($NodePath, ('"{0}" --managed-startup' -f $serverPath))
        $start.WorkingDirectory = $projectPath
        $start.UseShellExecute = $false
        $start.CreateNoWindow = $true
        $start.RedirectStandardInput = $true
        $start.RedirectStandardOutput = $true
        $start.RedirectStandardError = $true
        $process = [Diagnostics.Process]::new()
        $process.StartInfo = $start
        $started = $process.Start()
        $copyOutput = $process.StandardOutput.BaseStream.CopyToAsync($stdout)
        $copyError = $process.StandardError.BaseStream.CopyToAsync($stderr)

        while (-not $process.HasExited) {
            if ($event.WaitOne(250) -and -not $process.HasExited) {
                $process.StandardInput.WriteLine('stop')
                $process.StandardInput.Close()
                break
            }
        }
        $process.WaitForExit()
        [void] $copyOutput.GetAwaiter().GetResult()
        [void] $copyError.GetAwaiter().GetResult()
        return $process.ExitCode
    } finally {
        if ($process) {
            if ($started -and -not $process.HasExited) {
                $process.StandardInput.Close()
                [void] $process.WaitForExit(10000)
            }
            $process.Dispose()
        }
        if ($stdout) { $stdout.Dispose() }
        if ($stderr) { $stderr.Dispose() }
        $event.Dispose()
    }
}

switch ($Action) {
    'Enable' {
        $task = Get-BandstepTask
        if (-not $task) { Install-BandstepTask }
        else {
            $settings = $task.Settings
            if ($settings.RestartCount -ne 3 -or $settings.RestartInterval -ne 'PT1M' -or -not $settings.StartWhenAvailable) {
                $settings.RestartCount = 3
                $settings.RestartInterval = 'PT1M'
                $settings.StartWhenAvailable = $true
                Set-ScheduledTask -TaskPath '\' -TaskName $taskName -Settings $settings | Out-Null
                $task = Get-BandstepTask
            }
            if ($task.Actions[0].Execute -ne $scriptHostPath) {
                if ($task.State -eq 'Running') { Request-BandstepStop }
                Set-ScheduledTask -TaskPath '\' -TaskName $taskName -Action (New-BandstepTaskAction) | Out-Null
                $task = Get-BandstepTask
            }
            if ($task.State -eq 'Disabled') { Enable-ScheduledTask -InputObject $task | Out-Null }
        }
        Start-BandstepTask
    }
    'Start' { Start-BandstepTask }
    'Stop' {
        Request-BandstepStop
        Write-Output 'Da dung phien chay nen neu co. Lich tu khoi dong giu nguyen.'
    }
    'Disable' {
        $task = Get-BandstepTask
        if ($task) {
            $wasRunning = $task.State -eq 'Running'
            Disable-ScheduledTask -InputObject $task | Out-Null
            Request-BandstepStop $wasRunning
        }
        Write-Output 'Da tat tu khoi dong Bandstep.'
    }
    'Remove' {
        $task = Get-BandstepTask
        if ($task) {
            $wasRunning = $task.State -eq 'Running'
            Disable-ScheduledTask -InputObject $task | Out-Null
            Request-BandstepStop $wasRunning
            Unregister-ScheduledTask -InputObject $task -Confirm:$false
        }
        Write-Output 'Da go lich tu khoi dong Bandstep.'
    }
    'Status' { Show-Status }
    'Run' { exit (Run-Bandstep) }
}
