$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

$driverDirectory = Join-Path $PSScriptRoot 'lib'
$driverPath = Join-Path $driverDirectory 'mysql-connector-j-8.4.0.jar'
$gsonPath = Join-Path $driverDirectory 'gson-2.11.0.jar'
$junitPath = Join-Path $driverDirectory 'junit-platform-console-standalone-1.10.2.jar'
$mainClasses = Join-Path $PSScriptRoot 'build\classes'
$testClasses = Join-Path $PSScriptRoot 'build\test-classes'

New-Item -ItemType Directory -Force $driverDirectory | Out-Null
if (-not (Test-Path $driverPath)) {
    $driverUrl = 'https://repo.maven.apache.org/maven2/com/mysql/mysql-connector-j/8.4.0/mysql-connector-j-8.4.0.jar'
    Write-Host 'Downloading the MySQL JDBC driver (one time)...'
    Invoke-WebRequest -Uri $driverUrl -OutFile $driverPath
}
if (-not (Test-Path $junitPath)) {
    $junitUrl = 'https://repo.maven.apache.org/maven2/org/junit/platform/junit-platform-console-standalone/1.10.2/junit-platform-console-standalone-1.10.2.jar'
    Write-Host 'Downloading the JUnit test runner (one time)...'
    Invoke-WebRequest -Uri $junitUrl -OutFile $junitPath
}
if (-not (Test-Path $gsonPath)) {
    $gsonUrl = 'https://repo.maven.apache.org/maven2/com/google/code/gson/gson/2.11.0/gson-2.11.0.jar'
    Write-Host 'Downloading the Gson JSON library (one time)...'
    Invoke-WebRequest -Uri $gsonUrl -OutFile $gsonPath
}

$mainSources = Get-ChildItem (Join-Path $PSScriptRoot 'src\main\java') `
    -Recurse -Filter '*.java' |
    ForEach-Object { $_.FullName }
$testSources = Get-ChildItem (Join-Path $PSScriptRoot 'src\test\java') `
    -Recurse -Filter '*.java' |
    ForEach-Object { $_.FullName }

New-Item -ItemType Directory -Force $mainClasses | Out-Null
New-Item -ItemType Directory -Force $testClasses | Out-Null

Write-Host 'Compiling application and tests with Java 17...'
$compileClasspath = "$driverPath;$gsonPath;$junitPath"
& javac --release 17 -cp $compileClasspath -d $mainClasses $mainSources
if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}
& javac --release 17 -cp "$mainClasses;$compileClasspath" -d $testClasses $testSources
if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}

$testClasspath = "$mainClasses;$testClasses;$driverPath;$gsonPath"
& java -jar $junitPath execute --class-path $testClasspath --scan-class-path
exit $LASTEXITCODE
