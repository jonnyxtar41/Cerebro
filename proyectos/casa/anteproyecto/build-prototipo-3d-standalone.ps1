param(
  [string]$BaseDir = $PSScriptRoot
)

$ErrorActionPreference = "Stop"

$cssBase = Get-Content -Raw -Encoding UTF8 "$BaseDir\styles.css"
$css3d = Get-Content -Raw -Encoding UTF8 "$BaseDir\prototipo-3d.css"
$css = "$cssBase`n$css3d"

$scriptFiles = @(
  "data\prototipo-p1-data.js",
  "data\prototipo-p2-data.js",
  "data\prototipo-p3-data.js",
  "data\estado-actual-data.js",
  "js\vendor\three.min.js",
  "js\3d\config-3d.js",
  "js\3d\geometry-lot.js",
  "js\3d\geometry-slabs.js",
  "js\3d\geometry-walls.js",
  "js\3d\geometry-stairs.js",
  "js\3d\geometry-structure.js",
  "js\3d\geometry-furniture.js",
  "js\3d\geometry-facade.js",
  "js\3d\camera-controls.js",
  "js\3d\scene-builder.js",
  "js\3d\viewer-3d-app.js"
)

$scriptBlocks = foreach ($rel in $scriptFiles) {
  $content = Get-Content -Raw -Encoding UTF8 (Join-Path $BaseDir $rel)
  $content = $content.Replace("</script>", "<\/script>")
  "<script>`n$content`n</script>"
}
$scripts = ($scriptBlocks -join "`n")
$html = Get-Content -Raw -Encoding UTF8 "$BaseDir\prototipo-3d.html"

$cssPattern = '(?s)<link rel="stylesheet" href="styles\.css" />\s*<link rel="stylesheet" href="prototipo-3d\.css" />'
$scriptsPattern = '(?s)<script src="data/prototipo-p1-data\.js"></script>.*?<script src="js/3d/viewer-3d-app\.js"></script>'

if ($html -notmatch $cssPattern) { throw "No se encontró el bloque CSS esperado en prototipo-3d.html" }
if ($html -notmatch $scriptsPattern) { throw "No se encontró el bloque de scripts esperado en prototipo-3d.html" }

# MatchEvaluator evita interpretar '$' en Three.js / JS / CSS como backreferences
$styleBlock = "<style>`n$css`n</style>"
$html = [regex]::Replace($html, $cssPattern, [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $styleBlock })
$html = [regex]::Replace($html, $scriptsPattern, [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $scripts })

# Reescribir enlaces de navegación hacia versiones standalone
$html = $html.Replace('href="estado-actual.html"', 'href="estado-actual-standalone.html"')
$html = $html.Replace('href="prototipo-propuesto.html"', 'href="prototipo-propuesto-standalone.html"')
$html = $html.Replace('href="prototipo-3d.html"', 'href="prototipo-3d-standalone.html"')

$outPath = Join-Path $BaseDir "prototipo-3d-standalone.html"
[System.IO.File]::WriteAllText($outPath, $html, [System.Text.UTF8Encoding]::new($false))
Write-Host "Generado: $outPath"
