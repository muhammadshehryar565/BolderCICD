$cwd = Resolve-Path .
Set-Location -Path $cwd
$ts = Get-Date -Format yyyyMMdd_HHmmss
$arch = Join-Path -Path (Get-Location) -ChildPath ("archive\" + $ts)
if (-not (Test-Path $arch)) { New-Item -ItemType Directory -Path $arch -Force | Out-Null }
Write-Host "Archive folder: $arch"

$moveList = @(
  'tests\\dynamics-crm-login.spec.js',
  'tests\\dynamics-crm-mcp.spec.js',
  'tests\\dynamics-crm-navigation.spec.js',
  'tests\\helpers'
)

foreach ($item in $moveList) {
  if (Test-Path $item) {
    Move-Item -Force $item $arch
    Write-Host "Moved: $item"
  } else {
    Write-Host "Skipped: $item (not found)"
  }
}

$mcpFiles = @('mcp-integration.js','mcp-server.js','mcp-test.js','mcp-demo.ps1')
foreach ($f in $mcpFiles) {
  if (Test-Path $f) {
    Move-Item -Force $f $arch
    Write-Host "Moved: $f"
  } else {
    Write-Host "Skipped: $f (not found)"
  }
}

Write-Host '--- tests folder now:'
Get-ChildItem -Path tests | ForEach-Object { Write-Host $_.Name }
Write-Host '--- archive folder contents:'
Get-ChildItem -Path $arch | ForEach-Object { Write-Host $_.Name }
