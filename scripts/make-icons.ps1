Add-Type -AssemblyName System.Drawing
foreach ($iconSize in @(192,512)) {
    $bitmap = [System.Drawing.Bitmap]::new($iconSize,$iconSize)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml('#214e43'))
    $scale = $iconSize / 512.0
    $graphics.ScaleTransform($scale,$scale)
    $pen = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml('#e1e9b9'),15)
    $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    foreach ($x in @(172,228,284,340)) { $graphics.DrawLine($pen,$x,150,$x,362) }
    $pen.Width = 9
    $graphics.DrawLine($pen,150,205,362,205)
    $graphics.DrawLine($pen,150,284,362,284)
    $brush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#e9b574'))
    $graphics.FillEllipse($brush,204,181,48,48)
    $graphics.FillEllipse($brush,260,260,48,48)
    $outputPath = Join-Path $PSScriptRoot "../dist/icon-$iconSize.png"
    $bitmap.Save($outputPath,[System.Drawing.Imaging.ImageFormat]::Png)
    $graphics.Dispose(); $bitmap.Dispose(); $brush.Dispose(); $pen.Dispose()
}
