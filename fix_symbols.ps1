$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$files = Get-ChildItem -Path "src","index.html","public\manifest.json" -Include *.tsx,*.ts,*.html,*.json -Recurse -File -ErrorAction SilentlyContinue

$map = [ordered]@{
  'â€”' = '—'
  'â€¢' = '•'
  'â‰¥' = '≥'
  'â†“' = '↓'
  'â†’' = '→'
  'Â©'  = '©'
  'Â·'  = '·'
  'â€“' = '–'
}

foreach ($f in $files) {
  $c = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
  $orig = $c
  foreach ($k in $map.Keys) {
    $c = $c.Replace($k, $map[$k])
  }
  if ($c -ne $orig) {
    [System.IO.File]::WriteAllText($f.FullName, $c, $utf8NoBom)
    Write-Host "[FIXED] $($f.Name)" -ForegroundColor Green
  }
}
Write-Host "Done!" -ForegroundColor Cyan
