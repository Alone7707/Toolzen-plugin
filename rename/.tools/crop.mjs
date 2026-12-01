// 临时调试：裁剪截图局部放大，便于核对像素细节。
import { execFileSync } from 'node:child_process'

const [source, out, x, y, w, h, scale] = process.argv.slice(2)
const script = `
Add-Type -AssemblyName System.Drawing
$bmp = [System.Drawing.Bitmap]::FromFile((Resolve-Path '${source}'))
$rect = New-Object System.Drawing.Rectangle(${x}, ${y}, ${w}, ${h})
$crop = $bmp.Clone($rect, $bmp.PixelFormat)
$tw = [int](${w} * ${scale}); $th = [int](${h} * ${scale})
$scaled = New-Object System.Drawing.Bitmap($tw, $th)
$g = [System.Drawing.Graphics]::FromImage($scaled)
$g.InterpolationMode = 'NearestNeighbor'
$g.DrawImage($crop, 0, 0, $tw, $th)
$scaled.Save((Join-Path (Get-Location) '${out}'), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $scaled.Dispose(); $crop.Dispose(); $bmp.Dispose()
`
execFileSync('powershell', ['-NoProfile', '-Command', script], { stdio: 'inherit' })
console.log(`cropped ${source} -> ${out}`)
