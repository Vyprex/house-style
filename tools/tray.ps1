# Runs a command with no window and shows it as one icon in the notification area: its tooltip
# names it, Open (or a click) opens its address, Stop ends it with every process it started.
# The icon goes when the command ends, however it ends. Nothing to install (Windows Forms).
# Started through Windows hidden, so it outlives the shell that starts it (under agy too):
# DEVELOPMENT.windows.md, "The shells on this machine". From a project's root:
#   ..\..\house-style\tools\tray.ps1 -Name "Agora prototype :5178" `
#     -Url http://localhost:5178/index.html -Command "node house-kit/tools/serve.mjs 5178"
param(
  [Parameter(Mandatory)] [string] $Name,
  [Parameter(Mandatory)] [string] $Command,
  [string] $Url
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms, System.Drawing

# The command runs under cmd, so `npm run dev` and the like resolve as they do typed.
$start = New-Object System.Diagnostics.ProcessStartInfo
$start.FileName = "$env:ComSpec"
$start.Arguments = "/d /c $Command"
$start.WorkingDirectory = (Get-Location).Path
$start.UseShellExecute = $false
$start.CreateNoWindow = $true
$proc = [System.Diagnostics.Process]::Start($start)

# The icon: the name's first letter on a disc, so two servers' icons tell apart at a glance.
$bitmap = New-Object System.Drawing.Bitmap 32, 32
$g = [System.Drawing.Graphics]::FromImage($bitmap)
$g.SmoothingMode = 'AntiAlias'
$g.TextRenderingHint = 'AntiAliasGridFit'
$g.FillEllipse((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(38, 98, 160))), 0, 0, 31, 31)
$font = New-Object System.Drawing.Font 'Segoe UI', 15, ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
$format = New-Object System.Drawing.StringFormat
$format.Alignment = 'Center'
$format.LineAlignment = 'Center'
$g.DrawString($Name.Substring(0, 1).ToUpper(), $font, [System.Drawing.Brushes]::White, (New-Object System.Drawing.RectangleF 0, 1, 32, 32), $format)
$g.Dispose()

$icon = New-Object System.Windows.Forms.NotifyIcon
$icon.Icon = [System.Drawing.Icon]::FromHandle($bitmap.GetHicon())
$icon.Text = if ($Name.Length -gt 63) { $Name.Substring(0, 63) } else { $Name }  # its limit

$open = { if ($Url) { Start-Process $Url } }
$menu = New-Object System.Windows.Forms.ContextMenuStrip
if ($Url) { [void]$menu.Items.Add('Open', $null, $open) }
[void]$menu.Items.Add('Stop', $null, {
  # The whole tree: cmd, and whatever the command started under it.
  & "$env:SystemRoot\System32\taskkill.exe" /T /F /PID $proc.Id *> $null
})
$icon.ContextMenuStrip = $menu
$icon.add_MouseClick({ if ($_.Button -eq 'Left') { & $open } })
$icon.Visible = $true

# The command's end, by Stop, by itself or by hand, takes the icon with it.
$context = New-Object System.Windows.Forms.ApplicationContext
$timer = New-Object System.Windows.Forms.Timer
$timer.Interval = 500
$timer.add_Tick({ if ($proc.HasExited) { $timer.Stop(); $icon.Visible = $false; $icon.Dispose(); $context.ExitThread() } })
$timer.Start()
[System.Windows.Forms.Application]::Run($context)
