param([string]$Ffmpeg = 'C:\Program Files\MobSoft\ezCam\FFmpeg\ffmpeg.exe', [string[]]$Items = @('squat', 'deadlift', 'bench-press', 'overhead-press', 'barbell-row'))

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$output = Join-Path $root 'assets\exercises\videos'
New-Item -ItemType Directory -Force -Path $output | Out-Null

foreach ($name in $items) {
  $source = Join-Path $output "pacefit-$name-sprite.png"
  if (-not (Test-Path -LiteralPath $source)) { throw "Missing sprite: $source" }
  $first = Join-Path $env:TEMP "pacefit-$name-first.png"
  $second = Join-Path $env:TEMP "pacefit-$name-second.png"
  $target = Join-Path $output "pacefit-$name-loop.mp4"
  $poster = Join-Path $output "pacefit-$name-poster.jpg"
  $common = 'scale=480:480:force_original_aspect_ratio=decrease,pad=480:480:(ow-iw)/2:(oh-ih)/2:color=0x003447'
  try {
    & $Ffmpeg -hide_banner -loglevel error -y -i $source -vf "crop=trunc(iw/2):ih:0:0,$common" -frames:v 1 $first
    if ($LASTEXITCODE -ne 0) { throw "Could not create first frame: $name" }
    & $Ffmpeg -hide_banner -loglevel error -y -i $source -vf "crop=trunc(iw/2):ih:trunc(iw/2):0,$common" -frames:v 1 $second
    if ($LASTEXITCODE -ne 0) { throw "Could not create second frame: $name" }
    & $Ffmpeg -hide_banner -loglevel error -y -i $first -q:v 4 $poster
    if ($LASTEXITCODE -ne 0) { throw "Could not create poster: $name" }
    & $Ffmpeg -hide_banner -loglevel error -y -loop 1 -framerate 24 -t 1.6 -i $first -loop 1 -framerate 24 -t 1.6 -i $second -loop 1 -framerate 24 -t 1.6 -i $first -filter_complex '[0:v][1:v]xfade=transition=fade:duration=0.5:offset=1.1[ab];[ab][2:v]xfade=transition=fade:duration=0.5:offset=2.2,format=yuv420p[v]' -map '[v]' -an -c:v h264_mf -b:v 900k -movflags +faststart $target
    if ($LASTEXITCODE -ne 0) { throw "Could not render video: $name" }
    Get-Item -LiteralPath $target | Select-Object Name, Length
  } finally {
    Remove-Item -LiteralPath $first, $second -ErrorAction SilentlyContinue
  }
}