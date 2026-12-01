Add-Type -AssemblyName System.Windows.Forms

$dir = "$env:TEMP\clip-probe"
New-Item -ItemType Directory -Force $dir | Out-Null
Set-Content "$dir\aaa report.txt" 'a' -Encoding UTF8 -ErrorAction SilentlyContinue

function Read-Clip {
  for ($i = 0; $i -lt 12; $i++) {
    try { return [System.Windows.Forms.Clipboard]::GetDataObject() } catch { Start-Sleep -Milliseconds 250 }
  }
  return $null
}

# Explorer's real "Copy" verb == user pressing Ctrl+C on a file
$shell = New-Object -ComObject Shell.Application
$ns = $shell.Namespace($dir)
$ns.ParseName('aaa report.txt').InvokeVerb('copy')
Start-Sleep -Milliseconds 800

$d = Read-Clip
if ($null -eq $d) { Write-Host 'READ FAILED'; exit 1 }

Write-Host '=== clipboard formats after copying a FILE ==='
foreach ($f in $d.GetFormats()) { Write-Host "  - $f" }
Write-Host ''
Write-Host ('FileDrop present:    ' + $d.GetDataPresent('FileDrop'))
Write-Host ('FileNameW present:   ' + $d.GetDataPresent('FileNameW'))
Write-Host ('UnicodeText present: ' + $d.GetDataPresent([System.Windows.Forms.DataFormats]::UnicodeText))
Write-Host ('Text present:        ' + $d.GetDataPresent([System.Windows.Forms.DataFormats]::Text))

$text = [System.Windows.Forms.Clipboard]::GetText()
Write-Host ''
Write-Host ('GetText() length = ' + $text.Length + '  content=[[' + $text + ']]')

$files = [System.Windows.Forms.Clipboard]::GetFileDropList()
Write-Host ('GetFileDropList() = ' + $files.Count + ' item(s)')
foreach ($f in $files) { Write-Host ('  -> ' + $f) }

# Now the "Copy as path" verb, to see the text format the plugin must parse
$ns.ParseName('aaa report.txt').InvokeVerb('CopyAsPath')
Start-Sleep -Milliseconds 800
$d2 = Read-Clip
$text2 = [System.Windows.Forms.Clipboard]::GetText()
Write-Host ''
Write-Host '=== after Copy as path ==='
Write-Host ('formats: ' + ($d2.GetFormats() -join ', '))
Write-Host ('GetText() length = ' + $text2.Length)
Write-Host ('content raw: [' + $text2 + ']')
if ($text2.Length -gt 0) {
  $codes = @()
  foreach ($ch in $text2.ToCharArray()) { $codes += [int]$ch }
  Write-Host ('char codes: ' + ($codes -join ' '))
}
