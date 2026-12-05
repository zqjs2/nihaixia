$ErrorActionPreference = 'Stop'
$root = Join-Path $PSScriptRoot 'tcm3d'
$port = 8765
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $port)
$listener.Start()
$url = 'http://127.0.0.1:' + $port + '/demo/index.html'
Write-Host ('3D meridian atlas ready: ' + $url)
Write-Host 'Close this window to stop the service.'
Start-Process $url
$enc = [System.Text.Encoding]::UTF8
$mime = @{
  '.html'='text/html; charset=utf-8'
  '.js'='application/javascript; charset=utf-8'
  '.json'='application/json; charset=utf-8'
  '.glb'='model/gltf-binary'
  '.png'='image/png'
  '.jpg'='image/jpeg'
  '.jpeg'='image/jpeg'
  '.css'='text/css; charset=utf-8'
  '.md'='text/plain; charset=utf-8'
}
$rootFull = [System.IO.Path]::GetFullPath($root)
while ($true) {
  $client = $listener.AcceptTcpClient()
  try {
    $stream = $client.GetStream()
    $buf = New-Object byte[] 16384
    $n = $stream.Read($buf, 0, $buf.Length)
    if ($n -le 0) { continue }
    $req = $enc.GetString($buf, 0, $n)
    $first = ($req -split "`r?`n")[0]
    $parts = $first -split ' '
    $raw = '/'
    if ($parts.Length -gt 1) { $raw = $parts[1] }
    $path = [Uri]::UnescapeDataString(($raw -split '\?')[0]).TrimStart('/')
    if ($path -eq '') { $path = 'demo/index.html' }
    $file = [System.IO.Path]::GetFullPath((Join-Path $rootFull ($path -replace '/', '\')))
    if (-not $file.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase)) { throw 'bad path' }
    if (Test-Path -LiteralPath $file -PathType Leaf) {
      $bytes = [System.IO.File]::ReadAllBytes($file)
      $ext = [System.IO.Path]::GetExtension($file).ToLowerInvariant()
      $ct = 'application/octet-stream'
      if ($mime.ContainsKey($ext)) { $ct = $mime[$ext] }
      $head = "HTTP/1.1 200 OK`r`nContent-Type: $ct`r`nContent-Length: $($bytes.Length)`r`nCache-Control: no-cache`r`nConnection: close`r`n`r`n"
      $hb = $enc.GetBytes($head)
      $stream.Write($hb, 0, $hb.Length)
      $stream.Write($bytes, 0, $bytes.Length)
    } else {
      $head = "HTTP/1.1 404 Not Found`r`nContent-Length: 0`r`nConnection: close`r`n`r`n"
      $hb = $enc.GetBytes($head)
      $stream.Write($hb, 0, $hb.Length)
    }
    $stream.Flush()
  } catch {
  } finally {
    $client.Close()
  }
}
