param([int]$port = 8000)

Set-Location $PSScriptRoot
$url = "http://localhost:$port/index.html"

Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  LuxeAuto 3D Showroom Server" -ForegroundColor White
Write-Host "  Directory: $PSScriptRoot" -ForegroundColor Gray
Write-Host "  URL: $url" -ForegroundColor Yellow
Write-Host "  Press Ctrl+C to stop." -ForegroundColor Gray
Write-Host "========================================================" -ForegroundColor Cyan

Start-Process $url

try {
    $listener = New-Object System.Net.HttpListener
    $listener.Prefixes.Add("http://localhost:$port/")
    $listener.Start()
    Write-Host "Server listening via HttpListener on port $port..." -ForegroundColor Green

    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $path = $request.Url.AbsolutePath
        $decoded = [System.Uri]::UnescapeDataString($path).TrimStart('/')
        if ([string]::IsNullOrWhiteSpace($decoded)) { $decoded = "index.html" }
        $fullPath = Join-Path $PSScriptRoot $decoded.Replace('/', [System.IO.Path]::DirectorySeparatorChar)

        if (Test-Path $fullPath -PathType Leaf) {
            $bytes = [System.IO.File]::ReadAllBytes($fullPath)
            $ext = [System.IO.Path]::GetExtension($fullPath).ToLower()
            $mimes = @{
                '.html' = 'text/html';
                '.css'  = 'text/css';
                '.js'   = 'application/javascript';
                '.json' = 'application/json';
                '.gltf' = 'model/gltf+json';
                '.glb'  = 'model/gltf-binary';
                '.bin'  = 'application/octet-stream';
                '.hdr'  = 'application/octet-stream';
                '.zip'  = 'application/zip';
                '.png'  = 'image/png';
                '.jpg'  = 'image/jpeg';
                '.jpeg' = 'image/jpeg';
                '.webp' = 'image/webp';
                '.avif' = 'image/avif';
                '.svg'  = 'image/svg+xml';
                '.mp4'  = 'video/mp4';
                '.obj'  = 'text/plain';
                '.mtl'  = 'text/plain';
                '.fbx'  = 'application/octet-stream';
                '.woff' = 'font/woff';
                '.woff2'= 'font/woff2'
            }
            if ($mimes.ContainsKey($ext)) {
                $response.ContentType = $mimes[$ext]
            } else {
                $response.ContentType = "application/octet-stream"
            }
            $response.Headers.Add("Access-Control-Allow-Origin", "*")
            $response.StatusCode = 200
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $response.StatusCode = 404
        }
        $response.Close()
    }
} catch {
    Write-Host "HttpListener notice: $($_.Exception.Message)" -ForegroundColor Yellow
    Write-Host "Switching to raw TCP Socket server..." -ForegroundColor Cyan

    $tcp = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $port)
    $tcp.Start()
    Write-Host "TCP Socket Server active at $url" -ForegroundColor Green

    while ($true) {
        $client = $tcp.AcceptTcpClient()
        [System.Threading.ThreadPool]::QueueUserWorkItem({
            param($c)
            try {
                $stream = $c.GetStream()
                $reader = New-Object System.IO.StreamReader($stream)
                $line = $reader.ReadLine()
                if ($line) {
                    $parts = $line.Split(' ')
                    if ($parts.Length -ge 2) {
                        $reqPath = [System.Uri]::UnescapeDataString($parts[1]).TrimStart('/')
                        if ([string]::IsNullOrWhiteSpace($reqPath)) { $reqPath = "index.html" }
                        $fPath = Join-Path $using:PSScriptRoot $reqPath.Replace('/', [System.IO.Path]::DirectorySeparatorChar)
                        if (Test-Path $fPath -PathType Leaf) {
                            $data = [System.IO.File]::ReadAllBytes($fPath)
                            $ext = [System.IO.Path]::GetExtension($fPath).ToLower()
                            $ct = "application/octet-stream"
                            if ($ext -eq ".html") { $ct = "text/html" }
                            elseif ($ext -eq ".css") { $ct = "text/css" }
                            elseif ($ext -eq ".js") { $ct = "application/javascript" }
                            elseif ($ext -eq ".json") { $ct = "application/json" }
                            elseif ($ext -eq ".gltf") { $ct = "model/gltf+json" }
                            elseif ($ext -eq ".glb") { $ct = "model/gltf-binary" }
                            elseif ($ext -eq ".zip") { $ct = "application/zip" }
                            elseif ($ext -eq ".mp4") { $ct = "video/mp4" }
                            elseif ($ext -eq ".png") { $ct = "image/png" }
                            elseif ($ext -eq ".jpg" -or $ext -eq ".jpeg") { $ct = "image/jpeg" }
                            elseif ($ext -eq ".webp") { $ct = "image/webp" }
                            elseif ($ext -eq ".avif") { $ct = "image/avif" }
                            elseif ($ext -eq ".svg") { $ct = "image/svg+xml" }
                            elseif ($ext -eq ".obj" -or $ext -eq ".mtl") { $ct = "text/plain" }

                            $header = "HTTP/1.1 200 OK`r`nContent-Type: $ct`r`nContent-Length: $($data.Length)`r`nAccess-Control-Allow-Origin: *`r`nConnection: close`r`n`r`n"
                            $headerBytes = [System.Text.Encoding]::UTF8.GetBytes($header)
                            $stream.Write($headerBytes, 0, $headerBytes.Length)
                            
                            $chunkSize = 65536
                            $offset = 0
                            while ($offset -lt $data.Length) {
                                $toWrite = [System.Math]::Min($chunkSize, $data.Length - $offset)
                                $stream.Write($data, $offset, $toWrite)
                                $offset += $toWrite
                            }
                        } else {
                            $h404 = "HTTP/1.1 404 Not Found`r`nContent-Length: 0`r`nConnection: close`r`n`r`n"
                            $b404 = [System.Text.Encoding]::UTF8.GetBytes($h404)
                            $stream.Write($b404, 0, $b404.Length)
                        }
                    }
                }
                $c.Close()
            } catch {}
        }, $client) | Out-Null
    }
}
