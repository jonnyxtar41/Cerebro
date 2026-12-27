param(
  [string]$BaseDir = $PSScriptRoot
)

$ErrorActionPreference = "Stop"

$css = Get-Content -Raw -Encoding UTF8 "$BaseDir\styles.css"
$scriptFiles = @(
  "data\estado-actual-data.js",
  "data\plano-sanitario-data.js",
  "data\plano-electrico-data.js",
  "js\svg-renderer.js",
  "js\sanitary-renderer.js",
  "js\electric-renderer.js",
  "js\pan-zoom.js",
  "js\measure-tool.js",
  "js\coord-picker.js",
  "js\app.js"
)

$scriptBlocks = foreach ($rel in $scriptFiles) {
  $content = Get-Content -Raw -Encoding UTF8 (Join-Path $BaseDir $rel)
  "<script>`n$content`n</script>"
}
$scripts = ($scriptBlocks -join "`n")
$html = Get-Content -Raw -Encoding UTF8 "$BaseDir\estado-actual.html"

$cssPattern = '<link rel="stylesheet" href="styles\.css" />'
$scriptsPattern = '(?s)<script src="data/estado-actual-data\.js"></script>.*?<script src="js/app\.js"></script>'

if ($html -notmatch $cssPattern) { throw "No se encontró el enlace CSS esperado en estado-actual.html" }
if ($html -notmatch $scriptsPattern) { throw "No se encontró el bloque de scripts esperado en estado-actual.html" }

# Usar MatchEvaluator para evitar que secuencias '$' en JS/CSS se interpreten como backreferences
$styleBlock = "<style>`n$css`n</style>"
$html = [regex]::Replace($html, $cssPattern, [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $styleBlock })
$html = [regex]::Replace($html, $scriptsPattern, [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $scripts })

# Reescribir enlaces de navegación hacia versiones standalone
$html = $html.Replace('href="estado-actual.html"', 'href="estado-actual-standalone.html"')
$html = $html.Replace('href="prototipo-propuesto.html"', 'href="prototipo-propuesto-standalone.html"')
$html = $html.Replace('href="prototipo-3d.html"', 'href="prototipo-3d-standalone.html"')

$outPath = Join-Path $BaseDir "estado-actual-standalone.html"
[System.IO.File]::WriteAllText($outPath, $html, [System.Text.UTF8Encoding]::new($false))
Write-Host "Generado: $outPath"
