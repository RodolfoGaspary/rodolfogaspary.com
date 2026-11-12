# Regenerates the CV PDFs from the HTML sources with headless Chrome.
# Usage (from the repo root):  .\cv-source\build-cv.ps1            -> writes the PDFs to the repo root
#                              .\cv-source\build-cv.ps1 -OutDir X  -> writes them to folder X instead
param([string]$OutDir = (Split-Path $PSScriptRoot -Parent))

$chrome = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $chrome) { throw "Chrome or Edge not found." }

New-Item -ItemType Directory -Force $OutDir | Out-Null

$jobs = @{
  "cv-es.html"     = "CV_Rodolfo_Gaspary_Data_Analyst.pdf"
  "resume-en.html" = "Resume_Rodolfo_Gaspary_Data_Analyst_EN.pdf"
}

foreach ($src in $jobs.Keys) {
  $in  = "file:///" + ((Join-Path $PSScriptRoot $src) -replace '\\', '/')
  $out = Join-Path (Resolve-Path $OutDir) $jobs[$src]
  # virtual-time-budget gives the web font time to load before printing
  & $chrome --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=8000 `
    "--print-to-pdf=$out" $in 2>$null | Out-Null
  if (-not (Test-Path $out)) { throw "Failed to build $out" }
  "built $out"
}
