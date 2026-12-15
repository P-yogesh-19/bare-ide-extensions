param(
  [Parameter(Mandatory = $true)]
  [string]$PackagePath,
  [string]$ExtensionsDir = (Join-Path $env:LOCALAPPDATA "Bare-IDE\extensions")
)

$ErrorActionPreference = "Stop"

if (!(Test-Path $PackagePath)) {
  throw "Package not found: $PackagePath"
}

$tmp = Join-Path ([System.IO.Path]::GetTempPath()) ("bare-ext-" + [System.Guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $tmp -Force | Out-Null

try {
  Expand-Archive -Path $PackagePath -DestinationPath $tmp -Force
  $manifestFile = Join-Path $tmp "bare-extension.json"
  if (!(Test-Path $manifestFile)) {
    throw "Invalid extension package: missing bare-extension.json"
  }
  $manifest = Get-Content $manifestFile -Raw | ConvertFrom-Json
  if (-not $manifest.id) {
    throw "Invalid bare-extension.json: missing 'id'"
  }

  New-Item -ItemType Directory -Path $ExtensionsDir -Force | Out-Null
  $dest = Join-Path $ExtensionsDir $manifest.id
  if (Test-Path $dest) {
    Remove-Item -Path $dest -Recurse -Force
  }
  Copy-Item -Path $tmp -Destination $dest -Recurse -Force
  Write-Host "Installed $($manifest.name) ($($manifest.id) v$($manifest.version)) to $dest"
} finally {
  Remove-Item -Path $tmp -Recurse -Force -ErrorAction SilentlyContinue
}
