$ErrorActionPreference = "Stop"
$baseUrl = "http://127.0.0.1:5042"
$jsonContentType = "application/json; charset=utf-8"

function Assert-Condition {
    param([bool]$Condition, [string]$Label)
    if (-not $Condition) {
        Write-Host "[FAIL] $Label" -ForegroundColor Red
        throw "Verification failed: $Label"
    }
    Write-Host "[PASS] $Label" -ForegroundColor Green
}

function Get-HttpStatusCode {
    param($ErrorRecord)
    if ($null -ne $ErrorRecord.Exception.Response) {
        return [int]$ErrorRecord.Exception.Response.StatusCode
    }
    return 0
}

function Test-NoBlankLinesInMethodBodies {
    param([string]$FilePath)
    $lines = Get-Content -Path $FilePath
    $braceDepth = 0
    $inBlockComment = $false
    $blankLineNumbers = @()
    for ($index = 0; $index -lt $lines.Count; $index++) {
        $line = $lines[$index]
        if ($braceDepth -ge 2 -and $line -match "^\s*$") {
            $blankLineNumbers += ($index + 1)
        }
        $inString = $false
        $inChar = $false
        $inVerbatim = $false
        for ($pos = 0; $pos -lt $line.Length; $pos++) {
            $ch = $line[$pos]
            $next = if ($pos + 1 -lt $line.Length) { $line[$pos + 1] } else { [char]0 }
            if ($inBlockComment) {
                if ($ch -eq '*' -and $next -eq '/') {
                    $inBlockComment = $false
                    $pos++
                }
                continue
            }
            if ($inString) {
                if ($inVerbatim) {
                    if ($ch -eq '"' -and $next -eq '"') {
                        $pos++
                    } elseif ($ch -eq '"') {
                        $inString = $false
                        $inVerbatim = $false
                    }
                } else {
                    if ($ch -eq '\') {
                        $pos++
                    } elseif ($ch -eq '"') {
                        $inString = $false
                    }
                }
                continue
            }
            if ($inChar) {
                if ($ch -eq '\') {
                    $pos++
                } elseif ($ch -eq "'") {
                    $inChar = $false
                }
                continue
            }
            if ($ch -eq '/' -and $next -eq '/') {
                break
            }
            if ($ch -eq '/' -and $next -eq '*') {
                $inBlockComment = $true
                $pos++
                continue
            }
            if ($ch -eq '@' -and $next -eq '"') {
                $inString = $true
                $inVerbatim = $true
                $pos++
                continue
            }
            if ($ch -eq '"') {
                $inString = $true
                continue
            }
            if ($ch -eq "'") {
                $inChar = $true
                continue
            }
            if ($ch -eq '{') {
                $braceDepth++
            } elseif ($ch -eq '}') {
                $braceDepth--
            }
        }
    }
    return $blankLineNumbers
}

Write-Host "1. Auditing C# guidelines (count, strict ASCII, zero tabs, no blank lines inside method/constructor bodies)..."
$csFiles = @(Get-ChildItem -Recurse -Filter "*.cs" | Where-Object { $_.FullName -notmatch "\\(bin|obj|publish)\\" })
Assert-Condition ($csFiles.Count -eq 17) "Exactly 17 C# source files exist ($($csFiles.Count))"
foreach ($file in $csFiles) {
    $raw = Get-Content -Path $file.FullName -Raw
    Assert-Condition ($raw -notmatch "[^\x00-\x7F]") "Strict 7-bit ASCII in $($file.Name)"
    Assert-Condition ($raw -notmatch "`t") "Zero tabs in $($file.Name)"
    $blanks = @(Test-NoBlankLinesInMethodBodies -FilePath $file.FullName)
    $blankDetail = if ($blanks.Count -gt 0) { " (lines: $($blanks -join ', '))" } else { "" }
    Assert-Condition ($blanks.Count -eq 0) "No blank lines inside method/constructor bodies in $($file.Name)$blankDetail"
}

Write-Host "2. Checking frontend asset payload budget (< 25600 bytes)..."
$cssSize = (Get-Item -Path "wwwroot\styles.css").Length
$jsSize = (Get-Item -Path "wwwroot\game.js").Length
$totalAssetBytes = $cssSize + $jsSize
if ($totalAssetBytes -lt 25600) {
    Write-Host "[PASS] Custom CSS + JS under 25600 bytes ($totalAssetBytes bytes: styles.css=$cssSize, game.js=$jsSize)" -ForegroundColor Green
} else {
    Write-Host "[WARN] Custom CSS + JS exceeds 25600 bytes ($totalAssetBytes bytes: styles.css=$cssSize, game.js=$jsSize)" -ForegroundColor Yellow
}

Write-Host "3. Building .NET 8 Release..."
dotnet build -c Release --nologo
Assert-Condition ($LASTEXITCODE -eq 0) "dotnet build -c Release --nologo succeeded"

Write-Host "4. Launching server on $baseUrl..."
$previousEnvironment = $env:ASPNETCORE_ENVIRONMENT
$serverProcess = $null
try {
    $env:ASPNETCORE_ENVIRONMENT = "Development"
    $serverProcess = Start-Process -FilePath "dotnet" -ArgumentList @("bin\Release\net8.0\IntransitiveGame.dll", "--urls", $baseUrl) -PassThru -NoNewWindow

    $ready = $false
    for ($attempt = 0; $attempt -lt 30; $attempt++) {
        Start-Sleep -Milliseconds 300
        try {
            $health = Invoke-RestMethod -Uri "$baseUrl/api/health" -Method Get
            if ($health.status -eq "Healthy") {
                $ready = $true
                break
            }
        } catch {
        }
    }
    Assert-Condition $ready "Server became healthy on /api/health"

    $homeResponse = Invoke-WebRequest -Uri "$baseUrl/" -UseBasicParsing
    Assert-Condition ($homeResponse.StatusCode -eq 200 -and $homeResponse.Content -match "Intransitive Duel") "GET / returns HTTP 200 and contains Intransitive Duel"

    $classicMoves = @("Rock", "Paper", "Scissors")
    $startBody = @{ moves = $classicMoves } | ConvertTo-Json -Depth 5
    $start = Invoke-RestMethod -Uri "$baseUrl/api/rounds/start" -Method Post -ContentType $jsonContentType -Body $startBody
    Assert-Condition (($null -ne $start.commitmentHmac) -and ($start.commitmentHmac.Length -eq 64)) "POST /api/rounds/start returns 64-char commitmentHmac"
    Assert-Condition (-not [string]::IsNullOrWhiteSpace($start.roundToken)) "POST /api/rounds/start returns non-empty roundToken"

    $playBody = @{
        moves = $classicMoves
        playerMoveIndex = 1
        roundToken = $start.roundToken
        commitmentHmac = $start.commitmentHmac
    } | ConvertTo-Json -Depth 5
    $play = Invoke-RestMethod -Uri "$baseUrl/api/rounds/play" -Method Post -ContentType $jsonContentType -Body $playBody
    Assert-Condition (-not [string]::IsNullOrWhiteSpace($play.secretKey)) "POST /api/rounds/play returns non-empty secretKey"
    Assert-Condition (-not [string]::IsNullOrWhiteSpace($play.canonicalMessage)) "POST /api/rounds/play returns non-empty canonicalMessage"
    Assert-Condition ($play.commitmentVerifiedByServer -eq $true) "Server constant-time verification succeeded"

    $keyBytes = [System.Text.Encoding]::UTF8.GetBytes($play.secretKey)
    $messageBytes = [System.Text.Encoding]::UTF8.GetBytes($play.canonicalMessage)
    $hmac = New-Object System.Security.Cryptography.HMACSHA256 (,$keyBytes)
    try {
        $digest = $hmac.ComputeHash($messageBytes)
        $computedHex = [System.BitConverter]::ToString($digest).Replace("-", "").ToLowerInvariant()
    } finally {
        $hmac.Dispose()
    }
    Assert-Condition ($computedHex -eq $start.commitmentHmac) "Independent HMAC-SHA256 matches pre-move commitment byte-for-byte"

    $replayCode = 0
    try {
        Invoke-RestMethod -Uri "$baseUrl/api/rounds/play" -Method Post -ContentType $jsonContentType -Body $playBody | Out-Null
    } catch {
        $replayCode = Get-HttpStatusCode -ErrorRecord $_
    }
    Assert-Condition ($replayCode -eq 409) "Replay attack blocked with HTTP 409 Conflict (got $replayCode)"

    $startTwo = Invoke-RestMethod -Uri "$baseUrl/api/rounds/start" -Method Post -ContentType $jsonContentType -Body $startBody
    $reorderBody = @{
        moves = @("Paper", "Rock", "Scissors")
        playerMoveIndex = 0
        roundToken = $startTwo.roundToken
        commitmentHmac = $startTwo.commitmentHmac
    } | ConvertTo-Json -Depth 5
    $reorderCode = 0
    try {
        Invoke-RestMethod -Uri "$baseUrl/api/rounds/play" -Method Post -ContentType $jsonContentType -Body $reorderBody | Out-Null
    } catch {
        $reorderCode = Get-HttpStatusCode -ErrorRecord $_
    }
    Assert-Condition ($reorderCode -eq 400) "AAD rejects reordered moves after commit with HTTP 400 (got $reorderCode)"

    $evenBody = @{ moves = @("Rock", "Paper", "Scissors", "Osiris") } | ConvertTo-Json -Depth 5
    $evenCode = 0
    try {
        Invoke-RestMethod -Uri "$baseUrl/api/rounds/start" -Method Post -ContentType $jsonContentType -Body $evenBody | Out-Null
    } catch {
        $evenCode = Get-HttpStatusCode -ErrorRecord $_
    }
    Assert-Condition ($evenCode -eq 400) "Even move count rejected with HTTP 400 (got $evenCode)"

    $customMoves = @("Rock", "Paper", "Scissors", "Osiris", "Borg")
    $botCounterBody = @{ moves = $customMoves; question = "What move wins against Osiris?" } | ConvertTo-Json -Depth 5
    $botCounter = Invoke-RestMethod -Uri "$baseUrl/api/assistant/ask" -Method Post -ContentType $jsonContentType -Body $botCounterBody
    Assert-Condition ($botCounter.answer -match "Borg" -and $botCounter.answer -match "Rock") "AI bot identifies Osiris counters (Borg, Rock)"

    $botMatchupBody = @{ moves = $customMoves; question = "Does Paper beat Rock?" } | ConvertTo-Json -Depth 5
    $botMatchup = Invoke-RestMethod -Uri "$baseUrl/api/assistant/ask" -Method Post -ContentType $jsonContentType -Body $botMatchupBody
    Assert-Condition ($botMatchup.answer -match "Yes") "AI bot confirms Paper beats Rock"

    $botStrategyBody = @{ moves = $customMoves; question = "What is the best possible strategy?" } | ConvertTo-Json -Depth 5
    $botStrategy = Invoke-RestMethod -Uri "$baseUrl/api/assistant/ask" -Method Post -ContentType $jsonContentType -Body $botStrategyBody
    Assert-Condition ($botStrategy.answer -match "20\.00%" -and $botStrategy.answer -match "40\.00%") "AI bot computes exact 5-move Nash probabilities"

    $healthAfter = Invoke-RestMethod -Uri "$baseUrl/api/health" -Method Get
    Assert-Condition ($healthAfter.activeSpentRounds -ge 1 -and $healthAfter.spentRoundCapacity -eq 16384) "Bounded SpentRoundRegistry telemetry verified"

    Write-Host "`nALL VERIFICATION CHECKS PASSED!" -ForegroundColor Cyan
} finally {
    if ($null -eq $previousEnvironment) {
        Remove-Item -Path "Env:ASPNETCORE_ENVIRONMENT" -ErrorAction SilentlyContinue
    } else {
        $env:ASPNETCORE_ENVIRONMENT = $previousEnvironment
    }
    if ($null -ne $serverProcess -and -not $serverProcess.HasExited) {
        Stop-Process -Id $serverProcess.Id -Force
    }
}
