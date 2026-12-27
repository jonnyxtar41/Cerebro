param(
  [string]$BaseDir = $PSScriptRoot
)

$ErrorActionPreference = "Stop"

$cssBase = Get-Content -Raw -Encoding UTF8 "$BaseDir\styles.css"
$cssProto = Get-Content -Raw -Encoding UTF8 "$BaseDir\prototipo.css"
$css = "$cssBase`n$cssProto"

$scriptFiles = @(
  "data\prototipo-p1-data.js",
  "data\prototipo-p2-data.js",
  "data\prototipo-p3-data.js",
  "data\prototipo-transicion-data.js",
  "data\prototipo-propuestas-data.js",
  "data\prototipo-sanitario-data.js",
  "js\prototipo-renderer.js",
  "js\transicion-renderer.js",
  "js\propuestas-state.js",
  "js\propuestas-renderer.js",
  "js\prototipo-sanitario-renderer.js",
  "js\pan-zoom.js",
  "js\measure-tool.js",
  "js\coord-picker.js",
  "js\wall-sketcher.js",
  "js\prototipo-app.js"
)

$scriptBlocks = foreach ($rel in $scriptFiles) {
  $content = Get-Content -Raw -Encoding UTF8 (Join-Path $BaseDir $rel)
  "<script>`n$content`n</script>"
}
$scripts = ($scriptBlocks -join "`n")
$html = Get-Content -Raw -Encoding UTF8 "$BaseDir\prototipo-propuesto.html"

$cssPattern = '(?s)<link rel="stylesheet" href="styles\.css" />\s*<link rel="stylesheet" href="prototipo\.css" />'
$scriptsPattern = '(?s)<script src="data/prototipo-p1-data\.js"></script>.*?<script src="js/prototipo-app\.js"></script>'

if ($html -notmatch $cssPattern) { throw "No se encontró el bloque CSS esperado en prototipo-propuesto.html" }
if ($html -notmatch $scriptsPattern) { throw "No se encontró el bloque de scripts esperado en prototipo-propuesto.html" }

# MatchEvaluator evita interpretar '$' en JS/CSS como backreferences
$styleBlock = "<style>`n$css`n</style>"
$html = [regex]::Replace($html, $cssPattern, [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $styleBlock })
$html = [regex]::Replace($html, $scriptsPattern, [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $scripts })

# Reescribir enlaces de navegación hacia versiones standalone
$html = $html.Replace('href="estado-actual.html"', 'href="estado-actual-standalone.html"')
$html = $html.Replace('href="prototipo-propuesto.html"', 'href="prototipo-propuesto-standalone.html"')
$html = $html.Replace('href="prototipo-3d.html"', 'href="prototipo-3d-standalone.html"')

$outPath = Join-Path $BaseDir "prototipo-propuesto-standalone.html"
[System.IO.File]::WriteAllText($outPath, $html, [System.Text.UTF8Encoding]::new($false))
Write-Host "Generado: $outPath"
