param(
    [int]$Port = 0
)

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

$envFile = Join-Path (Split-Path -Parent $PSScriptRoot) '.env'
if (Test-Path $envFile) {
    $lineNumber = 0
    foreach ($line in Get-Content -LiteralPath $envFile) {
        $lineNumber++
        $trimmedLine = $line.Trim()
        if ([string]::IsNullOrWhiteSpace($trimmedLine) -or $trimmedLine.StartsWith('#')) {
            continue
        }

        $separator = $trimmedLine.IndexOf('=')
        if ($separator -lt 1) {
            throw "Invalid .env entry at line $lineNumber."
        }

        $name = $trimmedLine.Substring(0, $separator).Trim()
        if ($name -notmatch '^[A-Za-z_][A-Za-z0-9_]*$') {
            throw "Invalid .env variable name at line $lineNumber."
        }

        $value = $trimmedLine.Substring($separator + 1).Trim()
        if (($value.StartsWith('"') -and $value.EndsWith('"')) -or
                ($value.StartsWith("'") -and $value.EndsWith("'"))) {
            $value = $value.Substring(1, $value.Length - 2)
        }

        if ($null -eq [Environment]::GetEnvironmentVariable($name, 'Process')) {
            [Environment]::SetEnvironmentVariable($name, $value, 'Process')
        }
    }
}

if ($Port -eq 0) {
    $configuredPort = [Environment]::GetEnvironmentVariable('PORT', 'Process')
    $Port = if ([string]::IsNullOrWhiteSpace($configuredPort)) { 8080 } else { [int]$configuredPort }
}

$driverDirectory = Join-Path $PSScriptRoot 'lib'
$driverPath = Join-Path $driverDirectory 'mysql-connector-j-8.4.0.jar'
$gsonPath = Join-Path $driverDirectory 'gson-2.11.0.jar'
$buildDirectory = Join-Path $PSScriptRoot 'build\classes'

if (-not (Test-Path $driverPath)) {
    New-Item -ItemType Directory -Force $driverDirectory | Out-Null
    $driverUrl = 'https://repo.maven.apache.org/maven2/com/mysql/mysql-connector-j/8.4.0/mysql-connector-j-8.4.0.jar'
    Write-Host 'Downloading the MySQL JDBC driver (one time)...'
    Invoke-WebRequest -Uri $driverUrl -OutFile $driverPath
}
if (-not (Test-Path $gsonPath)) {
    New-Item -ItemType Directory -Force $driverDirectory | Out-Null
    $gsonUrl = 'https://repo.maven.apache.org/maven2/com/google/code/gson/gson/2.11.0/gson-2.11.0.jar'
    Write-Host 'Downloading the Gson JSON library (one time)...'
    Invoke-WebRequest -Uri $gsonUrl -OutFile $gsonPath
}

$sourceFiles = Get-ChildItem (Join-Path $PSScriptRoot 'src\main\java') `
    -Recurse -Filter '*.java' |
    ForEach-Object { $_.FullName }

New-Item -ItemType Directory -Force $buildDirectory | Out-Null
Write-Host 'Compiling PrepWise with Java 17...'
& javac --release 17 -cp "$driverPath;$gsonPath" -d $buildDirectory $sourceFiles
if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}

Write-Host 'Starting PrepWise...'
& java -cp "$buildDirectory;$driverPath;$gsonPath" prepwise.Main $Port
exit $LASTEXITCODE
