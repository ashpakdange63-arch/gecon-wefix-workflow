Add-Type -AssemblyName System.Drawing

$width = 7680
$height = 4320

Write-Host "Initializing 8K Bitmap ($width x $height)..."
$bmp = [System.Drawing.Bitmap]::new($width, $height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$bmp.SetResolution(300, 300) # 300 DPI for ultra-crisp print & 8K presentation

$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit

# Colors
$bgColor = [System.Drawing.Color]::FromArgb(255, 7, 13, 30) # #070D1E
$cardBgColor = [System.Drawing.Color]::FromArgb(245, 15, 26, 54) # Deep Navy
$cardInnerColor = [System.Drawing.Color]::FromArgb(255, 10, 18, 38)
$borderColor = [System.Drawing.Color]::FromArgb(255, 35, 56, 118)
$darkBorder = [System.Drawing.Color]::FromArgb(255, 30, 41, 59)

$cEmerald = [System.Drawing.Color]::FromArgb(255, 16, 185, 129)
$cCyan = [System.Drawing.Color]::FromArgb(255, 6, 182, 212)
$cAmber = [System.Drawing.Color]::FromArgb(255, 245, 158, 11)
$cPurple = [System.Drawing.Color]::FromArgb(255, 168, 85, 247)
$cBlue = [System.Drawing.Color]::FromArgb(255, 56, 189, 248)
$cPink = [System.Drawing.Color]::FromArgb(255, 236, 72, 153)

# Brushes
$bWhite = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::White)
$bSlate = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 148, 163, 184))
$bLightSlate = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 226, 232, 240))
$bDarkSlate = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 100, 116, 139))
$bEmerald = [System.Drawing.SolidBrush]::new($cEmerald)
$bCyan = [System.Drawing.SolidBrush]::new($cCyan)
$bAmber = [System.Drawing.SolidBrush]::new($cAmber)
$bBlue = [System.Drawing.SolidBrush]::new($cBlue)

# Fonts
$fHero = [System.Drawing.Font]::new("Segoe UI", 62, [System.Drawing.FontStyle]::Bold)
$fSub = [System.Drawing.Font]::new("Segoe UI", 30, [System.Drawing.FontStyle]::Regular)
$fCardNum = [System.Drawing.Font]::new("Segoe UI", 36, [System.Drawing.FontStyle]::Bold)
$fCardTitle = [System.Drawing.Font]::new("Segoe UI", 34, [System.Drawing.FontStyle]::Bold)
$fCardRole = [System.Drawing.Font]::new("Segoe UI", 20, [System.Drawing.FontStyle]::Bold)
$fBody = [System.Drawing.Font]::new("Segoe UI", 25, [System.Drawing.FontStyle]::Regular)
$fBullet = [System.Drawing.Font]::new("Segoe UI", 22, [System.Drawing.FontStyle]::Regular)
$fTech = [System.Drawing.Font]::new("Consolas", 20, [System.Drawing.FontStyle]::Bold)
$fSection = [System.Drawing.Font]::new("Segoe UI", 40, [System.Drawing.FontStyle]::Bold)
$fKPIValue = [System.Drawing.Font]::new("Segoe UI", 60, [System.Drawing.FontStyle]::Bold)
$fKPITitle = [System.Drawing.Font]::new("Segoe UI", 24, [System.Drawing.FontStyle]::Bold)
$fKPIDesc = [System.Drawing.Font]::new("Segoe UI", 19, [System.Drawing.FontStyle]::Regular)
$fFooter = [System.Drawing.Font]::new("Segoe UI", 22, [System.Drawing.FontStyle]::Bold)
$fBadge = [System.Drawing.Font]::new("Segoe UI", 18, [System.Drawing.FontStyle]::Bold)
$fChip = [System.Drawing.Font]::new("Segoe UI", 24, [System.Drawing.FontStyle]::Bold)

# Helper function to create rounded rectangle path
function Get-RoundedRectPath($rect, $radius) {
    $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $d = $radius * 2
    $path.AddArc($rect.X, $rect.Y, $d, $d, 180, 90)
    $path.AddArc($rect.Right - $d, $rect.Y, $d, $d, 270, 90)
    $path.AddArc($rect.Right - $d, $rect.Bottom - $d, $d, $d, 0, 90)
    $path.AddArc($rect.X, $rect.Bottom - $d, $d, $d, 90, 90)
    $path.CloseFigure()
    return $path
}

# 1. Clear background
$g.Clear($bgColor)

# Subtle grid
$gridPen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(18, 56, 189, 248), 2)
for ($x = 0; $x -lt $width; $x += 160) {
    $g.DrawLine($gridPen, $x, 0, $x, $height)
}
for ($y = 0; $y -lt $height; $y += 160) {
    $g.DrawLine($gridPen, 0, $y, $width, $y)
}
$gridPen.Dispose()

Write-Host "Rendering Header Banner..."
# 2. Header Box
$hdrRect = [System.Drawing.Rectangle]::new(200, 140, 7280, 420)
$hdrPath = Get-RoundedRectPath $hdrRect 28
$hdrBrush = [System.Drawing.SolidBrush]::new($cardBgColor)
$hdrPen = [System.Drawing.Pen]::new($borderColor, 4)
$g.FillPath($hdrBrush, $hdrPath)
$g.DrawPath($hdrPen, $hdrPath)

# Top gradient stripe
$stripeBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    [System.Drawing.Point]::new(200, 140),
    [System.Drawing.Point]::new(7480, 140),
    $cEmerald, $cBlue
)
$g.FillRectangle($stripeBrush, 200, 140, 7280, 14)
$stripeBrush.Dispose()

# Badges inside header
function Draw-Badge($g, $text, $x, $y, $w, $h, $color, $font) {
    $bRect = [System.Drawing.Rectangle]::new($x, $y, $w, $h)
    $bPath = Get-RoundedRectPath $bRect 12
    $bgBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(40, $color.R, $color.G, $color.B))
    $bPen = [System.Drawing.Pen]::new($color, 2)
    $g.FillPath($bgBrush, $bPath)
    $g.DrawPath($bPen, $bPath)
    
    $sf = [System.Drawing.StringFormat]::new()
    $sf.Alignment = [System.Drawing.StringAlignment]::Center
    $sf.LineAlignment = [System.Drawing.StringAlignment]::Center
    $tBrush = [System.Drawing.SolidBrush]::new($color)
    $g.DrawString($text, $font, $tBrush, [System.Drawing.RectangleF]::new($x, $y, $w, $h), $sf)
    
    $bgBrush.Dispose(); $bPen.Dispose(); $tBrush.Dispose(); $bPath.Dispose(); $sf.Dispose()
}

Draw-Badge $g "MUNICIPAL GRADE" 260 190 260 46 $cEmerald $fBadge
Draw-Badge $g "8K PRESENTATION SLIDE" 540 190 320 46 $cCyan $fBadge
Draw-Badge $g "16-STEP COMPLETE WORKFLOW" 880 190 350 46 $cPurple $fBadge

# Main Header Title
$g.DrawString("GECON / NEXUS WeFix  |  COMPLETE SYSTEM WORKFLOW ARCHITECTURE", $fHero, $bWhite, 260, 260)
$g.DrawString("Intelligent Municipal Field Technician Service Dispatch, Real-Time GPS Telemetry, Haversine Geo-AI & Escrow Settlement Platform", $fSub, $bSlate, 260, 360)

# System Core Chips
$chipText = "SYSTEM CORE:   SPA Frontend  •  Socket.io 4.8 WebSockets  •  MongoDB 2dsphere GeoJSON  •  Razorpay Escrow & UPI  •  5-Day Free Warranty SLA"
$g.DrawString($chipText, $fChip, $bEmerald, 260, 440)

# Right Header KPIs
function Draw-KPI($g, $x, $y, $w, $h, $val, $title, $desc, $valColor) {
    $rect = [System.Drawing.Rectangle]::new($x, $y, $w, $h)
    $path = Get-RoundedRectPath $rect 20
    $bgBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(200, 10, 20, 45))
    $pen = [System.Drawing.Pen]::new($darkBorder, 3)
    $g.FillPath($bgBrush, $path)
    $g.DrawPath($pen, $path)

    $vb = [System.Drawing.SolidBrush]::new($valColor)
    $bWhiteLocal = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::White)
    $bSlateLocal = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 148, 163, 184))
    $fKPIVal = [System.Drawing.Font]::new("Segoe UI", 60, [System.Drawing.FontStyle]::Bold)
    $fKPITit = [System.Drawing.Font]::new("Segoe UI", 24, [System.Drawing.FontStyle]::Bold)
    $fKPIDe = [System.Drawing.Font]::new("Segoe UI", 19, [System.Drawing.FontStyle]::Regular)

    $g.DrawString($val, $fKPIVal, $vb, $x + 35, $y + 30)
    $g.DrawString($title, $fKPITit, $bWhiteLocal, $x + 35, $y + 115)
    
    $sf = [System.Drawing.StringFormat]::new()
    $rectF = [System.Drawing.RectangleF]::new($x + 35, $y + 165, $w - 70, $h - 180)
    $g.DrawString($desc, $fKPIDe, $bSlateLocal, $rectF, $sf)
    
    $bgBrush.Dispose(); $pen.Dispose(); $vb.Dispose(); $path.Dispose(); $sf.Dispose()
    $bWhiteLocal.Dispose(); $bSlateLocal.Dispose(); $fKPIVal.Dispose(); $fKPITit.Dispose(); $fKPIDe.Dispose()
}

Draw-KPI $g 5000 200 520 290 "< 60s" "DISPATCH TIMEOUT SLA" "Auto-reroutes candidate if worker acceptance countdown expires." $cEmerald
Draw-KPI $g 5560 200 520 290 "1 Hz" "LIVE GPS RADAR" "Continuous heading & coordinate updates via isolated WebSocket room." $cCyan
Draw-KPI $g 6120 200 520 290 "100%" "ESCROW PROTECTION" "Locked until doorstep OTP + digital customer signature verification." $cAmber

Write-Host "Rendering 16 Workflow Cards..."

# Data for 16 Steps
$steps = @(
    @{
        num="01"; title="Citizen Register & Auth"; role="Citizen / Customer"; color=$cBlue;
        summary="Mobile OTP multi-factor authentication with 30s cooldown and JWT HMAC-SHA256 session token issuance.";
        d1="Pluggable carrier SMS gateway (Twilio / MSG91)";
        d2="Secure password hashing via bcryptjs (10 rounds)";
        d3="Saved multi-address profiles with doorstep GPS pins";
        tech="JWT Auth • bcryptjs • SMS Gateway"
    },
    @{
        num="02"; title="Service Category Taxonomy"; role="Citizen / Customer"; color=$cBlue;
        summary="Browse municipal rate cards across Plumbing, Electrical, HVAC, Carpentry, and Civil repair categories.";
        d1="Transparent standard rate card matrix & warranty tags";
        d2="Dynamic cost estimation engine with parts options";
        d3="24/7 NLP AI helpdesk chatbot for incident triage";
        tech="NLP Triage • Dynamic Rate Cards"
    },
    @{
        num="03"; title="Doorstep Geo-Booking"; role="Citizen / Customer"; color=$cBlue;
        summary="HTML5 Geolocation API pins exact customer coordinates; booking ticket #WX-XXXXX is generated in MongoDB.";
        d1="Google Maps Platform + Leaflet.js fallback";
        d2="Preferred arrival time window selection";
        d3="Generates encrypted 4-digit anti-scam doorstep OTP";
        tech="HTML5 Geo • Leaflet • Google Maps"
    },
    @{
        num="04"; title="AI Geo-Spatial Matching"; role="AI Core & Backend"; color=$cEmerald;
        summary="Haversine geodesic formula ranks candidates by 4 factors: Proximity, Skill Certification, Status, and Rating.";
        d1="Haversine formula: d = 2R · atan2(√a, √(1-a))";
        d2="MongoDB 2dsphere spatial index for sub-ms lookup";
        d3="Automated fallback radius expansion if busy";
        tech="Haversine AI • 2dsphere • Node.js"
    },
    @{
        num="05"; title="Admin Review & SLA Lock"; role="Municipal Admin"; color=$cAmber;
        summary="Municipal supervisor dashboard validates SLA urgency, emergency tickets, and locks optimal technician dispatch.";
        d1="Real-time citizen incident triage alert stream";
        d2="Manual override for emergency public works tickets";
        d3="SLA breach counter with automated escalation";
        tech="Admin Console • SLA Monitor"
    },
    @{
        num="06"; title="Real-Time Push Broadcast"; role="Platform Core"; color=$cEmerald;
        summary="Socket.io emits targeted WebSocket dispatch event, triggers client synthetic audio chime, and dispatches SMS.";
        d1="WebSocket isolated room: room:booking:WX-XXXXX";
        d2="Web Audio API synthesized alerting tone";
        d3="Instant SMS dispatch alert to worker phone";
        tech="Socket.io 4.8 • Web Audio API"
    },
    @{
        num="07"; title="Worker Job Offer Handshake"; role="Field Technician"; color=$cPurple;
        summary="Technician mobile handheld PWA presents full-screen modal with citizen address, distance, payout, and timer.";
        d1="Strict 60-second synchronized acceptance timer";
        d2="Estimated earnings and estimated travel time preview";
        d3="Audio alert looping until worker acknowledgment";
        tech="Mobile PWA • Countdown Engine"
    },
    @{
        num="08"; title="Acceptance / Auto-Reroute"; role="Worker & Engine"; color=$cPurple;
        summary="Accept locks worker assignment in MongoDB; Reject/Timeout triggers auto-reroute to the next ranked candidate.";
        d1="Atomic MongoDB transaction avoids race conditions";
        d2="Instant customer tracking screen activation";
        d3="Auto-escalation to backup zone pool upon reject";
        tech="Atomic Mongoose • Auto-Reroute"
    },
    @{
        num="09"; title="Live GPS Scooter Telemetry"; role="Field Technician"; color=$cPurple;
        summary="Worker scooter streams 1Hz GPS telemetry (lat, lng, speed, heading) broadcasted directly onto citizen radar map.";
        d1="worker:update_location -> customer:technician_moved";
        d2="Smooth marker interpolation & vehicle heading rotation";
        d3="Real-time dynamic traffic-adjusted ETA updates";
        tech="GPS Telemetry • WebSocket 1Hz"
    },
    @{
        num="10"; title="Milestone State Machine"; role="Field Technician"; color=$cPurple;
        summary="Work order transitions strictly through 4 verified milestones: IN_TRANSIT -> ARRIVED -> IN_PROGRESS -> COMPLETED.";
        d1="Synchronized two-way state broadcast to citizen & admin";
        d2="Geo-fence arrival verification at doorstep threshold";
        d3="Timestamped milestone logs in MongoDB audit trail";
        tech="Finite State Machine • Audit Trail"
    },
    @{
        num="11"; title="Doorstep OTP & Photo Proof"; role="Citizen & Worker"; color=$cPink;
        summary="Anti-scam verification: Worker enters citizen's 4-digit OTP to unlock job, and uploads before/after photos.";
        d1="Doorstep 4-digit cryptographic OTP handshake";
        d2="Multer secure disk upload with 10MB ceiling & MIME checks";
        d3="Client HTML5 Canvas compression before upload";
        tech="Anti-Scam OTP • Multer • Canvas"
    },
    @{
        num="12"; title="Touchscreen Digital Signature"; role="Citizen / Customer"; color=$cBlue;
        summary="Citizen inspects completed work and signs on HTML5 Canvas pad; base64 signature is bound to the immutable order.";
        d1="Smooth pressure-sensitive HTML5 Canvas signature pad";
        d2="Base64 JSON serialization stored with work order";
        d3="Irreversible customer job completion confirmation";
        tech="HTML5 Canvas • Base64 Digital Sig"
    },
    @{
        num="13"; title="Razorpay Escrow Settlement"; role="Platform Core"; color=$cEmerald;
        summary="Citizen payment held in ESCROW_LOCKED status is unlocked upon signature; automated UPI payout settles to worker.";
        d1="Razorpay Checkout SDK supporting UPI, QR, Cards";
        d2="HMAC-SHA256 signature verification prevents spoofing";
        d3="Instant worker payout release to verified VPA/UPI";
        tech="Razorpay SDK • HMAC-SHA256 • UPI"
    },
    @{
        num="14"; title="5-Star Rating & AI Feedback"; role="Citizen / Customer"; color=$cBlue;
        summary="Citizen submits 1-5 star review and feedback; score recalculates worker reputation and feeds into AI dispatch ranking.";
        d1="Dynamic Bayesian average recalculation in MongoDB";
        d2="5-Day free warranty guarantee activated (#CMP-XXXXX)";
        d3="Negative feedback flags automatic supervisor review";
        tech="Bayesian AI Feedback • 5-Day Warranty"
    },
    @{
        num="15"; title="Immutable DB Audit Logging"; role="Platform Core"; color=$cEmerald;
        summary="All telemetry, timestamps, signatures, photo URLs, and payment IDs are committed to MongoDB immutable collections.";
        d1="Mongoose schema validation with strict data contracts";
        d2="Automated TTL indexes for expired OTP purge (0s TTL)";
        d3="Municipal compliance record readiness & legal audit";
        tech="MongoDB Atlas • Mongoose 9.10 • TTL"
    },
    @{
        num="16"; title="Municipal BI Heatmaps & PDF"; role="Municipal Admin"; color=$cAmber;
        summary="Supervisor generates municipal demand density heatmaps, technician SLA compliance matrices, and exports PDF reports.";
        d1="Spatial demand heatmaps across city municipal wards";
        d2="SLA compliance, average turnaround, and worker ranking";
        d3="jsPDF & AutoTable client-side executive PDF generation";
        tech="BI Analytics • jsPDF • Ward Heatmaps"
    }
)

$cardW = 1750
$cardH = 630
$gapX = 90
$gapY = 65
$baseX = 200
$baseY = 620

for ($i = 0; $i -lt $steps.Count; $i++) {
    $col = $i % 4
    $row = [Math]::Floor($i / 4)
    $cx = $baseX + $col * ($cardW + $gapX)
    $cy = $baseY + $row * ($cardH + $gapY)
    $step = $steps[$i]
    $cColor = $step.color

    # Card background
    $cRect = [System.Drawing.Rectangle]::new($cx, $cy, $cardW, $cardH)
    $cPath = Get-RoundedRectPath $cRect 24
    $cBrush = [System.Drawing.SolidBrush]::new($cardBgColor)
    $cPen = [System.Drawing.Pen]::new($borderColor, 3)
    $g.FillPath($cBrush, $cPath)
    $g.DrawPath($cPen, $cPath)

    # Accent Top Stripe
    $accentBrush = [System.Drawing.SolidBrush]::new($cColor)
    $g.FillRectangle($accentBrush, $cx + 24, $cy, $cardW - 48, 10)
    $accentBrush.Dispose()

    # Step Number Pill
    $npRect = [System.Drawing.Rectangle]::new($cx + 45, $cy + 45, 90, 70)
    $npPath = Get-RoundedRectPath $npRect 16
    $npBg = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(40, $cColor.R, $cColor.G, $cColor.B))
    $npPen = [System.Drawing.Pen]::new($cColor, 2)
    $g.FillPath($npBg, $npPath)
    $g.DrawPath($npPen, $npPath)
    
    $sfCenter = [System.Drawing.StringFormat]::new()
    $sfCenter.Alignment = [System.Drawing.StringAlignment]::Center
    $sfCenter.LineAlignment = [System.Drawing.StringAlignment]::Center
    $npTextBrush = [System.Drawing.SolidBrush]::new($cColor)
    $g.DrawString($step.num, $fCardNum, $npTextBrush, [System.Drawing.RectangleF]::new($cx + 45, $cy + 45, 90, 70), $sfCenter)

    # Step Title
    $g.DrawString($step.title, $fCardTitle, $bWhite, $cx + 160, $cy + 52)

    # Role Badge on Right
    Draw-Badge $g $step.role ($cx + $cardW - 430) ($cy + 55) 385 52 $cColor $fCardRole

    # Divider line
    $divPen = [System.Drawing.Pen]::new($darkBorder, 2)
    $g.DrawLine($divPen, $cx + 45, $cy + 145, $cx + $cardW - 45, $cy + 145)
    $divPen.Dispose()

    # Summary text
    $sfWrap = [System.Drawing.StringFormat]::new()
    $sumRectF = [System.Drawing.RectangleF]::new($cx + 45, $cy + 170, $cardW - 90, 80)
    $g.DrawString($step.summary, $fBody, $bLightSlate, $sumRectF, $sfWrap)

    # Inner Bullet Box
    $inRect = [System.Drawing.Rectangle]::new($cx + 45, $cy + 265, $cardW - 90, 240)
    $inPath = Get-RoundedRectPath $inRect 16
    $inBrush = [System.Drawing.SolidBrush]::new($cardInnerColor)
    $inPen = [System.Drawing.Pen]::new($darkBorder, 2)
    $g.FillPath($inBrush, $inPath)
    $g.DrawPath($inPen, $inPath)

    # Draw 3 bullet items
    $bullets = @($step.d1, $step.d2, $step.d3)
    $bDotBrush = [System.Drawing.SolidBrush]::new($cColor)
    for ($b = 0; $b -lt 3; $b++) {
        $by = $cy + 300 + $b * 60
        $g.FillEllipse($bDotBrush, $cx + 80, $by + 6, 12, 12)
        $g.DrawString($bullets[$b], $fBullet, $bSlate, $cx + 110, $by)
    }
    $bDotBrush.Dispose()

    # Bottom Tech Stack Tag Bar
    $tagRect = [System.Drawing.Rectangle]::new($cx + 45, $cy + 535, $cardW - 90, 55)
    $tagPath = Get-RoundedRectPath $tagRect 12
    $tagBg = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 15, 23, 42))
    $tagPen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(255, 51, 65, 85), 2)
    $g.FillPath($tagBg, $tagPath)
    $g.DrawPath($tagPen, $tagPath)

    $fTagLbl = [System.Drawing.Font]::new("Segoe UI", 18, [System.Drawing.FontStyle]::Bold)
    $g.DrawString("STACK MODULE:", $fTagLbl, $bDarkSlate, $cx + 70, $cy + 550)
    $tagValBrush = [System.Drawing.SolidBrush]::new($cColor)
    $g.DrawString($step.tech, $fTech, $tagValBrush, $cx + 250, $cy + 550)
    $tagValBrush.Dispose(); $fTagLbl.Dispose()

    # Draw arrow between cards in same row
    if ($col -lt 3) {
        $arrowPen = [System.Drawing.Pen]::new($cCyan, 5)
        $arrowPen.DashStyle = [System.Drawing.Drawing2D.DashStyle]::Dash
        $ax1 = $cx + $cardW + 10
        $ay1 = $cy + $cardH / 2
        $ax2 = $ax1 + 65
        $g.DrawLine($arrowPen, $ax1, $ay1, $ax2, $ay1)
        
        # Arrowhead
        $aBrush = [System.Drawing.SolidBrush]::new($cCyan)
        $arrowHead = @(
            [System.Drawing.Point]::new($ax2 + 10, $ay1),
            [System.Drawing.Point]::new($ax2 - 10, $ay1 - 10),
            [System.Drawing.Point]::new($ax2 - 10, $ay1 + 10)
        )
        $g.FillPolygon($aBrush, $arrowHead)
        $arrowPen.Dispose(); $aBrush.Dispose()
    }
}

Write-Host "Rendering Bottom Tech Stack Specification..."
# 4. Bottom Tech Stack Specification Box
$botRect = [System.Drawing.Rectangle]::new(200, 3440, 7280, 680)
$botPath = Get-RoundedRectPath $botRect 28
$g.FillPath($hdrBrush, $botPath)
$g.DrawPath($hdrPen, $botPath)

# Top stripe for bottom box
$stripeBrush2 = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    [System.Drawing.Point]::new(200, 3440),
    [System.Drawing.Point]::new(7480, 3440),
    $cEmerald, $cBlue
)
$g.FillRectangle($stripeBrush2, 200, 3440, 7280, 14)
$stripeBrush2.Dispose()

$g.DrawString("PLATFORM TECHNOLOGY STACK & INFRASTRUCTURE SPECIFICATION", $fSection, $bWhite, 260, 3490)
$g.DrawString("Engineered for Sub-Second Municipal Dispatching, 1Hz Live Telemetry Sockets, and Cryptographic Escrow Guarantee", $fSub, $bSlate, 260, 3560)

# 5 Tech Stack Columns
$stacks = @(
    @{
        title="FRONTEND ARCHITECTURE"; color=$cBlue;
        items=@(
            "SPA with Vanilla JS (ES6+)",
            "Tailwind CSS v3 + FontAwesome 6.4",
            "Google Maps API + Leaflet.js fallback",
            "HTML5 Canvas digital signatures",
            "Web Audio API synthesized chimes",
            "jsPDF v2.5.1 + AutoTable export"
        )
    },
    @{
        title="BACKEND ENGINE"; color=$cEmerald;
        items=@(
            "Node.js (v20+) non-blocking async runtime",
            "Express.js (v5.2.1) MVC architecture",
            "Socket.io (v4.8.4) WebSocket telemetry",
            "Multer secure disk upload with MIME check",
            "Carrier SMS multi-factor OTP (Twilio)",
            "Cloudflare HTTPS zero-config tunnel"
        )
    },
    @{
        title="AI, ML & OCR"; color=$cPurple;
        items=@(
            "Haversine Geo-AI matching (R=6371km)",
            "4-Factor Candidate Ranking algorithm",
            "Tesseract.js WASM client Aadhaar OCR",
            "12-digit UIDAI regex verification engine",
            "Rule-based NLP helpdesk triage chatbot",
            "Automated priority ticket escalation"
        )
    },
    @{
        title="DATABASE & INTEGRITY"; color=$cAmber;
        items=@(
            "MongoDB document store with Mongoose ODM",
            "2dsphere GeoJSON spatial indexing",
            "Automated MongoDB TTL Indexes (0s) purge",
            "Atomic Mongoose document updates",
            "Immutable work order audit logging",
            "5-Day Free Warranty re-dispatch ticketing"
        )
    },
    @{
        title="SECURITY & ESCROW"; color=$cPink;
        items=@(
            "bcryptjs password hashing (10 rounds)",
            "Stateless JWT tokens (HMAC-SHA256)",
            "Role-Based Access Control (RBAC)",
            "4-Digit Doorstep Anti-Scam OTP check",
            "Razorpay Checkout & webhook validation",
            "Escrow lock until citizen approval"
        )
    }
)

$colW = 1380
$colGap = 65
$colBaseX = 260
$colBaseY = 3630

$fStackTitle = [System.Drawing.Font]::new("Segoe UI", 24, [System.Drawing.FontStyle]::Bold)
$fStackItem = [System.Drawing.Font]::new("Segoe UI", 21, [System.Drawing.FontStyle]::Regular)

for ($s = 0; $s -lt $stacks.Count; $s++) {
    $st = $stacks[$s]
    $scx = $colBaseX + $s * ($colW + $colGap)
    
    $sRect = [System.Drawing.Rectangle]::new($scx, $colBaseY, $colW, 450)
    $sPath = Get-RoundedRectPath $sRect 20
    $sBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(220, 10, 18, 38))
    $sPen = [System.Drawing.Pen]::new($darkBorder, 2)
    $g.FillPath($sBrush, $sPath)
    $g.DrawPath($sPen, $sPath)

    # Column top accent
    $sAccBrush = [System.Drawing.SolidBrush]::new($st.color)
    $g.FillRectangle($sAccBrush, $scx + 20, $colBaseY, $colW - 40, 8)

    # Column Title
    $g.DrawString($st.title, $fStackTitle, $sAccBrush, $scx + 35, $colBaseY + 30)

    # Column Divider
    $g.DrawLine($sPen, $scx + 35, $colBaseY + 80, $scx + $colW - 35, $colBaseY + 80)

    # Items
    for ($it = 0; $it -lt $st.items.Count; $it++) {
        $ity = $colBaseY + 115 + $it * 54
        $g.FillEllipse($sAccBrush, $scx + 40, $ity + 8, 10, 10)
        $g.DrawString($st.items[$it], $fStackItem, $bLightSlate, $scx + 65, $ity)
    }

    $sBrush.Dispose(); $sPen.Dispose(); $sAccBrush.Dispose(); $sPath.Dispose()
}

# Footer Slide Bar
$footPen = [System.Drawing.Pen]::new($darkBorder, 2)
$g.DrawLine($footPen, 200, 4200, 7480, 4200)
$g.DrawString("CONFIDENTIAL & PROPRIETARY  •  GECON WEFIX MUNICIPAL WORKFLOW DISPATCH PORTAL  •  16:9 EXECUTIVE PRESENTATION SLIDE", $fFooter, $bDarkSlate, 200, 4235)

$sfRight = [System.Drawing.StringFormat]::new()
$sfRight.Alignment = [System.Drawing.StringAlignment]::Far
$g.DrawString("NATIVE 8K ULTRA-HD (7680 × 4320 px @ 300 DPI)  •  OPTIMIZED FOR POWERPOINT", $fFooter, $bEmerald, [System.Drawing.RectangleF]::new(200, 4235, 7280, 60), $sfRight)

Write-Host "Saving 8K PNG image..."
$destPng = "C:\Users\ADMIN\Downloads\nexus-wefix-workflow\nexus_wefix_workflow_complete_8k.png"
$bmp.Save($destPng, [System.Drawing.Imaging.ImageFormat]::Png)

Write-Host "Cleaning up resources..."
$g.Dispose()
$bmp.Dispose()
$bWhite.Dispose(); $bSlate.Dispose(); $bLightSlate.Dispose(); $bDarkSlate.Dispose()
$bEmerald.Dispose(); $bCyan.Dispose(); $bAmber.Dispose(); $bBlue.Dispose()

Write-Host "SUCCESS: 8K Workflow PNG generated at $destPng!"
