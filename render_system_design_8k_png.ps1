Add-Type -AssemblyName System.Drawing

$width = 7680
$height = 4320

Write-Host "Initializing 8K System Design Bitmap ($width x $height)..."
$bmp = [System.Drawing.Bitmap]::new($width, $height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$bmp.SetResolution(300, 300) # 300 DPI for ultra-crisp print & 8K presentation

$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit

# Colors
$bgColor = [System.Drawing.Color]::FromArgb(255, 6, 11, 25) # Deep Obsidian
$cardBgColor = [System.Drawing.Color]::FromArgb(245, 14, 25, 52)
$cardInnerColor = [System.Drawing.Color]::FromArgb(255, 9, 16, 35)
$tierBgColor = [System.Drawing.Color]::FromArgb(180, 20, 32, 60)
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
$bPurple = [System.Drawing.SolidBrush]::new($cPurple)
$bBlue = [System.Drawing.SolidBrush]::new($cBlue)
$bPink = [System.Drawing.SolidBrush]::new($cPink)

# Fonts
$fHero = [System.Drawing.Font]::new("Segoe UI", 60, [System.Drawing.FontStyle]::Bold)
$fSub = [System.Drawing.Font]::new("Segoe UI", 28, [System.Drawing.FontStyle]::Regular)
$fTier = [System.Drawing.Font]::new("Segoe UI", 26, [System.Drawing.FontStyle]::Bold)
$fCardTitle = [System.Drawing.Font]::new("Segoe UI", 28, [System.Drawing.FontStyle]::Bold)
$fCardSub = [System.Drawing.Font]::new("Segoe UI", 20, [System.Drawing.FontStyle]::Bold)
$fBody = [System.Drawing.Font]::new("Segoe UI", 20, [System.Drawing.FontStyle]::Regular)
$fTech = [System.Drawing.Font]::new("Consolas", 18, [System.Drawing.FontStyle]::Bold)
$fKPIVal = [System.Drawing.Font]::new("Segoe UI", 56, [System.Drawing.FontStyle]::Bold)
$fKPITit = [System.Drawing.Font]::new("Segoe UI", 23, [System.Drawing.FontStyle]::Bold)
$fKPIDe = [System.Drawing.Font]::new("Segoe UI", 18, [System.Drawing.FontStyle]::Regular)
$fBadge = [System.Drawing.Font]::new("Segoe UI", 18, [System.Drawing.FontStyle]::Bold)
$fChip = [System.Drawing.Font]::new("Segoe UI", 23, [System.Drawing.FontStyle]::Bold)
$fFooter = [System.Drawing.Font]::new("Segoe UI", 20, [System.Drawing.FontStyle]::Bold)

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

# 1. Background
$g.Clear($bgColor)

# Subtle grid
$gridPen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(16, 56, 189, 248), 2)
for ($x = 0; $x -lt $width; $x += 160) { $g.DrawLine($gridPen, $x, 0, $x, $height) }
for ($y = 0; $y -lt $height; $y += 160) { $g.DrawLine($gridPen, 0, $y, $width, $y) }
$gridPen.Dispose()

Write-Host "Rendering System Design Header..."
# 2. Header
$hdrRect = [System.Drawing.Rectangle]::new(200, 140, 7280, 420)
$hdrPath = Get-RoundedRectPath $hdrRect 28
$hdrBrush = [System.Drawing.SolidBrush]::new($cardBgColor)
$hdrPen = [System.Drawing.Pen]::new($borderColor, 4)
$g.FillPath($hdrBrush, $hdrPath)
$g.DrawPath($hdrPen, $hdrPath)

$stripeBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    [System.Drawing.Point]::new(200, 140),
    [System.Drawing.Point]::new(7480, 140),
    $cBlue, $cEmerald
)
$g.FillRectangle($stripeBrush, 200, 140, 7280, 14)
$stripeBrush.Dispose()

Draw-Badge $g "SYSTEM DESIGN SPEC" 260 190 320 46 $cBlue $fBadge
Draw-Badge $g "5-TIER ENTERPRISE STACK" 610 190 350 46 $cEmerald $fBadge
Draw-Badge $g "8K PRESENTATION SLIDE" 990 190 330 46 $cPurple $fBadge

$g.DrawString("GECON / NEXUS WeFix  |  DISTRIBUTED SYSTEM DESIGN & ARCHITECTURE", $fHero, $bWhite, 260, 260)
$g.DrawString("High-Availability Event-Driven Architecture: Real-Time Sockets, Dual Geospatial Mapping, Geo-AI Haversine Core & Escrow Gateway", $fSub, $bSlate, 260, 360)

$chipText = "ARCH PATTERN:   Event-Driven MVC + WebSockets  •  Node.js 20+ Runtime  •  Express 5.2 Router  •  MongoDB 2dsphere GeoJSON  •  Tesseract.js WASM OCR"
$g.DrawString($chipText, $fChip, $bCyan, 260, 440)

# Right Header KPIs
function Draw-KPI($g, $x, $y, $w, $h, $val, $title, $desc, $valColor) {
    $rect = [System.Drawing.Rectangle]::new($x, $y, $w, $h)
    $path = Get-RoundedRectPath $rect 20
    $bgBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(200, 10, 20, 45))
    $pen = [System.Drawing.Pen]::new($darkBorder, 3)
    $g.FillPath($bgBrush, $path)
    $g.DrawPath($pen, $path)

    $vb = [System.Drawing.SolidBrush]::new($valColor)
    $g.DrawString($val, $fKPIVal, $vb, $x + 35, $y + 30)
    $g.DrawString($title, $fKPITit, $bWhite, $x + 35, $y + 115)
    
    $sf = [System.Drawing.StringFormat]::new()
    $rectF = [System.Drawing.RectangleF]::new($x + 35, $y + 165, $w - 70, $h - 180)
    $g.DrawString($desc, $fKPIDe, $bSlate, $rectF, $sf)
    
    $bgBrush.Dispose(); $pen.Dispose(); $vb.Dispose(); $path.Dispose(); $sf.Dispose()
}

Draw-KPI $g 5000 200 520 290 "0% Downtime" "HYBRID MAPPING FAILOVER" "Google Maps Platform JS API with zero-downtime Leaflet.js / OSM failover." $cBlue
Draw-KPI $g 5560 200 520 290 "< 50 ms" "BIDIRECTIONAL LATENCY" "Socket.io WebSocket channels stream scooter coordinates & status live." $cEmerald
Draw-KPI $g 6120 200 520 290 "< 1 ms" "SPATIAL QUERY SPEED" "MongoDB 2dsphere spherical geometry index for doorstep proximity lookup." $cPurple

Write-Host "Rendering Tier 1: Client Surfaces..."
# ==========================================
# TIER 1: CLIENT APPLICATION SURFACES
# ==========================================
$t1Rect = [System.Drawing.Rectangle]::new(200, 620, 7280, 560)
$t1Path = Get-RoundedRectPath $t1Rect 24
$t1Bg = [System.Drawing.SolidBrush]::new($tierBgColor)
$g.FillPath($t1Bg, $t1Path)
$g.DrawPath($hdrPen, $t1Path)
$g.DrawString("TIER 01: CLIENT APPLICATION & PRESENTATION SURFACES", $fTier, $bBlue, 240, 650)

# Client Cards
$clients = @(
    @{
        title="Citizen / Customer SPA"; role="WEB / MOBILE PWA"; color=$cBlue;
        sub="Vanilla JS (ES6+) • Tailwind CSS v3 • Canvas API";
        items=@(
            "• Doorstep Geo-Pinning: Google Maps Platform API with automatic Leaflet.js / OpenStreetMap failover.",
            "• Interactive HTML5 Canvas Touch Signature pad capturing Base64 JSON customer sign-off.",
            "• Real-Time Tracking Radar: Listens on customer:technician_moved WebSocket events with vehicle rotation."
        );
        modules="MODULES: AuthModal • ServiceCatalog • MapBooking • LiveRadarMap • SignaturePad • RazorpayCheckout"
    },
    @{
        title="Technician Handheld PWA"; role="FIELD PWA ENGINE"; color=$cPurple;
        sub="HTML5 Geolocation API • Web Audio API • Camera API";
        items=@(
            "• 1Hz GPS Transmitter: Emits worker:update_location (lat, lng, speed, heading) while in transit.",
            "• Synchronized 60-second Job Offer countdown modal with looping Web Audio synthesized chime.",
            "• Doorstep Anti-Scam OTP verification keypad and camera upload for before/after repair proof photos."
        );
        modules="MODULES: OfferModalTimer • GpsBroadcaster • MilestoneStepper • OtpValidator • CameraUploadModal"
    },
    @{
        title="Admin & Supervisor Console"; role="SUPERVISOR OPS"; color=$cAmber;
        sub="jsPDF v2.5.1 • jsPDF-AutoTable • Density Heatmaps";
        items=@(
            "• Real-Time Dispatch Triage: Live SLA compliance board with manual technician override for emergencies.",
            "• Municipal Ward Density Heatmaps: Spatial analysis of service volume, technician coverage & demand spikes.",
            "• One-Click BI PDF Export: Automated generation of signed municipal governance audit reports & invoices."
        );
        modules="MODULES: SlaMonitor • DispatchConsole • HeatmapViewer • ComplaintDesk • PdfExportEngine"
    }
)

for ($c = 0; $c -lt 3; $c++) {
    $cl = $clients[$c]
    $cx = 240 + $c * (2340 + 65)
    $cRect = [System.Drawing.Rectangle]::new($cx, 710, 2340, 440)
    $cPath = Get-RoundedRectPath $cRect 20
    $cBrush = [System.Drawing.SolidBrush]::new($cardBgColor)
    $cPen = [System.Drawing.Pen]::new($borderColor, 2.5)
    $g.FillPath($cBrush, $cPath)
    $g.DrawPath($cPen, $cPath)

    $accBrush = [System.Drawing.SolidBrush]::new($cl.color)
    $g.FillRectangle($accBrush, $cx + 20, 710, 2300, 8)
    $accBrush.Dispose()

    $g.DrawString($cl.title, $fCardTitle, $bWhite, $cx + 35, 740)
    Draw-Badge $g $cl.role ($cx + 2340 - 270) 735 235 44 $cl.color $fBadge
    
    $divPen = [System.Drawing.Pen]::new($darkBorder, 1.5)
    $g.DrawLine($divPen, $cx + 35, 795, $cx + 2305, 795)
    $divPen.Dispose()

    $subBrush = [System.Drawing.SolidBrush]::new($cl.color)
    $g.DrawString($cl.sub, $fCardSub, $subBrush, $cx + 35, 810)
    $subBrush.Dispose()

    for ($it = 0; $it -lt $cl.items.Count; $it++) {
        $g.DrawString($cl.items[$it], $fBody, $bLightSlate, $cx + 35, 860 + $it * 45)
    }

    $modRect = [System.Drawing.Rectangle]::new($cx + 35, 1020, 2270, 45)
    $modPath = Get-RoundedRectPath $modRect 10
    $modBg = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 15, 23, 42))
    $modPen = [System.Drawing.Pen]::new($darkBorder, 1.5)
    $g.FillPath($modBg, $modPath)
    $g.DrawPath($modPen, $modPath)
    $g.DrawString($cl.modules, $fTech, $bCyan, $cx + 50, 1032)
    $modBg.Dispose(); $modPen.Dispose(); $modPath.Dispose()

    $cBrush.Dispose(); $cPen.Dispose(); $cPath.Dispose()
}

Write-Host "Rendering Tier 2: Edge & Security..."
# ==========================================
# TIER 2: EDGE GATEWAY & SECURITY
# ==========================================
$t2Rect = [System.Drawing.Rectangle]::new(200, 1240, 7280, 500)
$t2Path = Get-RoundedRectPath $t2Rect 24
$g.FillPath($t1Bg, $t2Path)
$g.DrawPath($hdrPen, $t2Path)
$g.DrawString("TIER 02: NETWORKING, EDGE GATEWAY & SECURITY INFRASTRUCTURE", $fTier, $bEmerald, 240, 1270)

$edges = @(
    @{
        title="Cloudflare Edge Tunnel"; color=$cEmerald;
        tech="HTTPS • Reverse Proxy • WAF";
        items=@(
            "• Zero-config public HTTPS tunnel for mobile devices.",
            "• CORS origin whitelisting & 15MB payload buffer.",
            "• Global SSL/TLS encryption terminating at edge.",
            "• Port forwarding tunnel to localhost:3000."
        );
        cmd="CMD: npx cloudflared tunnel --url http://127.0.0.1:3000"
    },
    @{
        title="JWT & RBAC Gatekeeper"; color=$cBlue;
        tech="HMAC-SHA256 • bcryptjs 10 Rounds";
        items=@(
            "• Stateless bearer tokens with 30-day validity.",
            "• protect middleware validates token signatures.",
            "• authorize('admin','worker','customer') RBAC.",
            "• Salted hashes protect credentials against leaks."
        );
        cmd="MIDDLEWARE: verifyToken(req,res,next) & checkRole()"
    },
    @{
        title="Multi-Factor SMS Gateway"; color=$cAmber;
        tech="Twilio / Fast2SMS / MSG91 Layer";
        items=@(
            "• Cryptographic randomInt() 6-digit OTP engine.",
            "• Stored as one-way SHA-256 hashes in MongoDB.",
            "• Strict 30s cooldown and 5-attempt rate limiter.",
            "• Self-purging records via MongoDB TTL (300s)."
        );
        cmd="ENDPOINTS: POST /api/otp/send & /api/otp/verify"
    },
    @{
        title="Multer Secure Storage"; color=$cPink;
        tech="DiskStorage • MIME Whitelist";
        items=@(
            "• Strict MIME check: jpeg, png, webp, pdf only.",
            "• 10MB per-file upload payload ceiling enforcement.",
            "• Cryptographically randomized disk file naming.",
            "• Isolated persistent /uploads/ volume mounting."
        );
        cmd="ENDPOINTS: POST /api/upload (Proof & KYC Photos)"
    }
)

for ($e = 0; $e -lt 4; $e++) {
    $ed = $edges[$e]
    $ex = 240 + $e * (1740 + 73)
    $eRect = [System.Drawing.Rectangle]::new($ex, 1330, 1740, 380)
    $ePath = Get-RoundedRectPath $eRect 18
    $eBrush = [System.Drawing.SolidBrush]::new($cardBgColor)
    $ePen = [System.Drawing.Pen]::new($borderColor, 2)
    $g.FillPath($eBrush, $ePath)
    $g.DrawPath($ePen, $ePath)

    $eAcc = [System.Drawing.SolidBrush]::new($ed.color)
    $g.FillRectangle($eAcc, $ex + 15, 1330, 1710, 8)
    $eAcc.Dispose()

    $g.DrawString($ed.title, $fCardTitle, $bWhite, $ex + 30, 1355)
    $g.DrawString($ed.tech, $fCardSub, $bCyan, $ex + 30, 1400)
    
    for ($it = 0; $it -lt $ed.items.Count; $it++) {
        $g.DrawString($ed.items[$it], $fBody, $bLightSlate, $ex + 30, 1450 + $it * 42)
    }

    $eModRect = [System.Drawing.Rectangle]::new($ex + 25, 1635, 1690, 42)
    $eModPath = Get-RoundedRectPath $eModRect 8
    $eModBg = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 15, 23, 42))
    $g.FillPath($eModBg, $eModPath)
    $g.DrawString($ed.cmd, $fTech, $bEmerald, $ex + 35, 1646)
    $eModBg.Dispose(); $eModPath.Dispose()

    $eBrush.Dispose(); $ePen.Dispose(); $ePath.Dispose()
}

Write-Host "Rendering Tier 3: Core Application & WebSockets..."
# ==========================================
# TIER 3: CORE APPLICATION & WEBSOCKET ENGINE
# ==========================================
$t3Rect = [System.Drawing.Rectangle]::new(200, 1800, 7280, 600)
$t3Path = Get-RoundedRectPath $t3Rect 24
$g.FillPath($t1Bg, $t3Path)
$g.DrawPath($hdrPen, $t3Path)
$g.DrawString("TIER 03: CORE APPLICATION SERVER & REAL-TIME WEBSOCKET ENGINE", $fTier, $bCyan, 240, 1830)

# Express API Server (Left)
$srvRect = [System.Drawing.Rectangle]::new(240, 1890, 3540, 480)
$srvPath = Get-RoundedRectPath $srvRect 20
$srvBrush = [System.Drawing.SolidBrush]::new($cardBgColor)
$srvPen = [System.Drawing.Pen]::new($borderColor, 2.5)
$g.FillPath($srvBrush, $srvPath)
$g.DrawPath($srvPen, $srvPath)
$g.FillRectangle($bEmerald, 260, 1890, 3500, 8)

$g.DrawString("Node.js 20+ Runtime & Express.js 5.2 MVC Server", $fCardTitle, $bWhite, 280, 1920)
$g.DrawString("REST API CONTROLLER ROUTES & BUSINESS LOGIC", $fCardSub, $bEmerald, 280, 1965)

$apiItems = @(
    "• /api/auth: Worker & citizen credentials registration, bcrypt verification, and JWT session issuance.",
    "• /api/workers: Dynamic status querying (isOnline), certified trade taxonomies, and live radius lookups.",
    "• /api/bookings: Ticket progression state machine, doorstep OTP verification, customer digital signature binding.",
    "• /api/complaints: 5-Day Free Warranty automated rework dispatch tickets (CMP-XXXXX) at cost: 0."
)
for ($it = 0; $it -lt $apiItems.Count; $it++) {
    $g.DrawString($apiItems[$it], $fBody, $bLightSlate, 280, 2020 + $it * 48)
}

$fsmRect = [System.Drawing.Rectangle]::new(280, 2240, 3460, 90)
$fsmPath = Get-RoundedRectPath $fsmRect 12
$fsmBg = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(40, 16, 185, 129))
$fsmPen = [System.Drawing.Pen]::new($cEmerald, 2)
$g.FillPath($fsmBg, $fsmPath)
$g.DrawPath($fsmPen, $fsmPath)
$g.DrawString("LIFECYCLE STATE MACHINE (FSM):", $fBadge, $bEmerald, 305, 2255)
$g.DrawString("CREATED  -->  DISPATCHED  -->  ACCEPTED  -->  IN_TRANSIT  -->  ARRIVED  -->  WORKING  -->  COMPLETED  -->  PAID", $fTech, $bWhite, 305, 2290)
$fsmBg.Dispose(); $fsmPen.Dispose(); $fsmPath.Dispose()

# Socket.io Cluster (Right)
$wsRect = [System.Drawing.Rectangle]::new(3860, 1890, 3540, 480)
$wsPath = Get-RoundedRectPath $wsRect 20
$g.FillPath($srvBrush, $wsPath)
$g.DrawPath($srvPen, $wsPath)
$g.FillRectangle($bCyan, 3880, 1890, 3500, 8)

$g.DrawString("Socket.io (v4.8.4) Real-Time WebSocket Telemetry Cluster", $fCardTitle, $bWhite, 3900, 1920)
$g.DrawString("BIDIRECTIONAL REAL-TIME EVENT BUS (SUB-50ms LATENCY)", $fCardSub, $bCyan, 3900, 1965)

$wsItems = @(
    "• join: Client connects to isolated channel room:booking:WX-XXXXX for private ticket telemetry.",
    "• worker:update_location: Ingests 1Hz GPS telemetry (lat, lng, speed, heading) and updates DB.",
    "• customer:technician_moved: Broadcasts live marker update & bearing rotation to citizen map view.",
    "• admin:dispatch_job & worker:decision: 60s countdown synchronization & acceptance handshake."
)
for ($it = 0; $it -lt $wsItems.Count; $it++) {
    $g.DrawString($wsItems[$it], $fBody, $bLightSlate, 3900, 2020 + $it * 48)
}

$wsRoomRect = [System.Drawing.Rectangle]::new(3900, 2240, 3460, 90)
$wsRoomPath = Get-RoundedRectPath $wsRoomRect 12
$wsRoomBg = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(40, 6, 182, 212))
$wsRoomPen = [System.Drawing.Pen]::new($cCyan, 2)
$g.FillPath($wsRoomBg, $wsRoomPath)
$g.DrawPath($wsRoomPen, $wsRoomPath)
$g.DrawString("ISOLATED ROOMS & BROADCAST CHANNELS:", $fBadge, $bCyan, 3925, 2255)
$g.DrawString("booking:{id} (Private Track)  •  workers:available (Broadcast)  •  admin:alerts (Supervisor SLA Stream)", $fTech, $bWhite, 3925, 2290)
$wsRoomBg.Dispose(); $wsRoomPen.Dispose(); $wsRoomPath.Dispose()

Write-Host "Rendering Tier 4: AI & Spatial Intelligence..."
# ==========================================
# TIER 4: AI & SPATIAL ENGINES
# ==========================================
$t4Rect = [System.Drawing.Rectangle]::new(200, 2460, 7280, 580)
$t4Path = Get-RoundedRectPath $t4Rect 24
$g.FillPath($t1Bg, $t4Path)
$g.DrawPath($hdrPen, $t4Path)
$g.DrawString("TIER 04: AI, COMPUTER VISION & SPATIAL INTELLIGENCE ENGINES", $fTier, $bPurple, 240, 2490)

$ais = @(
    @{
        title="Haversine Geo-AI Dispatch"; color=$cEmerald;
        formula="d = 2 · R · atan2(√a, √(1-a))  [R = 6371 km]";
        items=@(
            "• Spherical geodesic surface distance calculations.",
            "• 4-Factor Weighted Scoring: Proximity, Skill, Online, Rating.",
            "• Sub-millisecond execution via MongoDB 2dsphere spatial index.",
            "• Automated radius fallback expansion if initial workers busy."
        );
        exec="OPTIMIZATION: Haversine distance ranking ensures <60s dispatch SLA"
    },
    @{
        title="Tesseract.js WASM OCR"; color=$cPurple;
        formula="Regex: /\b([0-9]{4})\s+([0-9]{4})\s+([0-9]{4})\b/";
        items=@(
            "• Client-Side WebAssembly OCR for government Aadhaar cards.",
            "• Scans for UIDAI tokens: 'Government of India', 'UIDAI', etc.",
            "• Canvas pre-processing: Grayscale & adaptive binarization.",
            "• Auto-updates worker kycVerified: true in MongoDB upon match."
        );
        exec="PRIVACY: Zero-latency client inference with no cloud data exposure"
    },
    @{
        title="NLP Municipal Triage Chatbot"; color=$cBlue;
        formula="Intent Classification & Urgency Keyword Scoring";
        items=@(
            "• 24/7 Citizen problem parsing: Leaks, sparking, drainage.",
            "• Automated life safety instructions before technician arrives.",
            "• Generates prioritized emergency ticket #NX-HD-XXXXX.",
            "• Visual pulse & audio alert injection into municipal console."
        );
        exec="CIVIC SAFETY: Rapid containment of public electrical & water hazards"
    }
)

for ($a = 0; $a -lt 3; $a++) {
    $ai = $ais[$a]
    $ax = 240 + $a * (2340 + 65)
    $aRect = [System.Drawing.Rectangle]::new($ax, 2550, 2340, 460)
    $aPath = Get-RoundedRectPath $aRect 20
    $aBrush = [System.Drawing.SolidBrush]::new($cardBgColor)
    $aPen = [System.Drawing.Pen]::new($borderColor, 2.5)
    $g.FillPath($aBrush, $aPath)
    $g.DrawPath($aPen, $aPath)

    $aAcc = [System.Drawing.SolidBrush]::new($ai.color)
    $g.FillRectangle($aAcc, $ax + 20, 2550, 2300, 8)
    $aAcc.Dispose()

    $g.DrawString($ai.title, $fCardTitle, $bWhite, $ax + 35, 2580)
    
    $fBoxRect = [System.Drawing.Rectangle]::new($ax + 35, 2630, 2270, 60)
    $fBoxPath = Get-RoundedRectPath $fBoxRect 10
    $fBoxBg = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(40, $ai.color.R, $ai.color.G, $ai.color.B))
    $g.FillPath($fBoxBg, $fBoxPath)
    $aiBrush = [System.Drawing.SolidBrush]::new($ai.color)
    $g.DrawString($ai.formula, $fTech, $aiBrush, $ax + 50, 2648)
    $fBoxBg.Dispose(); $aiBrush.Dispose(); $fBoxPath.Dispose()

    for ($it = 0; $it -lt $ai.items.Count; $it++) {
        $g.DrawString($ai.items[$it], $fBody, $bLightSlate, $ax + 35, 2715 + $it * 45)
    }

    $aiModRect = [System.Drawing.Rectangle]::new($ax + 35, 2920, 2270, 45)
    $aiModPath = Get-RoundedRectPath $aiModRect 10
    $aiModBg = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 15, 23, 42))
    $g.FillPath($aiModBg, $aiModPath)
    $g.DrawString($ai.exec, $fTech, $bEmerald, $ax + 50, 2932)
    $aiModBg.Dispose(); $aiModPath.Dispose()

    $aBrush.Dispose(); $aPen.Dispose(); $aPath.Dispose()
}

Write-Host "Rendering Tier 5: Database & Financial Escrow..."
# ==========================================
# TIER 5: DATABASE & FINANCIAL ESCROW
# ==========================================
$t5Rect = [System.Drawing.Rectangle]::new(200, 3100, 7280, 660)
$t5Path = Get-RoundedRectPath $t5Rect 24
$g.FillPath($t1Bg, $t5Path)
$g.DrawPath($hdrPen, $t5Path)
$g.DrawString("TIER 05: DATA PERSISTENCE, STORAGE & FINANCIAL ESCROW SETTLEMENT", $fTier, $bAmber, 240, 3130)

# Left: MongoDB Models
$dbRect = [System.Drawing.Rectangle]::new(240, 3190, 4700, 540)
$dbPath = Get-RoundedRectPath $dbRect 20
$dbBrush = [System.Drawing.SolidBrush]::new($cardBgColor)
$g.FillPath($dbBrush, $dbPath)
$g.DrawPath($srvPen, $dbPath)
$g.FillRectangle($bEmerald, 260, 3190, 4660, 8)

$g.DrawString("MongoDB Atlas Database & Mongoose ODM (v9.10.2) Models", $fCardTitle, $bWhite, 280, 3220)

$models = @(
    @{
        name="User Model"; coll="users"; color=$cBlue;
        fields=@("name: String", "email: String (unique)", "password: (select: false)", "role: ['customer','worker','admin']", "addresses: [{ lat, lng }]");
        note="bcryptjs 10 rounds"
    },
    @{
        name="Worker Model"; coll="2dsphere GeoJSON"; color=$cEmerald;
        fields=@("location: Point [lng, lat]", "category: Plumbing/AC", "isOnline: Boolean", "rating: Number (Bayesian)", "kycVerified: Boolean");
        note="2dsphere spatial index"
    },
    @{
        name="Booking Model"; coll="bookings"; color=$cBlue;
        fields=@("bookingId: 'WX-XXXXX'", "location: Point [lng, lat]", "status: FSM State", "otp: Anti-Scam 4-Digit", "customerSignature: Base64");
        note="Signed proof attached"
    },
    @{
        name="Complaint Model"; coll="5-Day Warranty"; color=$cPurple;
        fields=@("complaintId: 'CMP-XXXX'", "originalBookingId: Ref", "warrantyStatus: ACTIVE", "reworkCost: 0", "reAssignedWorkerId: Ref");
        note="Zero-cost re-dispatch"
    },
    @{
        name="OTP Model"; coll="TTL: Auto-Purge"; color=$cAmber;
        fields=@("phone: String", "otpHash: SHA-256", "attempts: Number (Max 5)", "expiresAt: Date (300s TTL)", "cooldownUntil: Date (30s)");
        note="TTL index: 0s expiry"
    }
)

for ($m = 0; $m -lt 5; $m++) {
    $mo = $models[$m]
    $mx = 280 + $m * (880 + 40)
    $mRect = [System.Drawing.Rectangle]::new($mx, 3280, 880, 420)
    $mPath = Get-RoundedRectPath $mRect 14
    $mBg = [System.Drawing.SolidBrush]::new($cardInnerColor)
    $mPen = [System.Drawing.Pen]::new($darkBorder, 1.5)
    $g.FillPath($mBg, $mPath)
    $g.DrawPath($mPen, $mPath)

    $mColBrush = [System.Drawing.SolidBrush]::new($mo.color)
    $g.DrawString($mo.name, $fCardSub, $mColBrush, $mx + 20, 3300)
    $g.DrawString($mo.coll, $fTech, $bDarkSlate, $mx + 20, 3335)
    
    $divP = [System.Drawing.Pen]::new($darkBorder, 1)
    $g.DrawLine($divP, $mx + 20, 3365, $mx + 860, 3365)
    $divP.Dispose()

    for ($f = 0; $f -lt $mo.fields.Count; $f++) {
        $g.DrawString("• " + $mo.fields[$f], $fTech, $bLightSlate, $mx + 20, 3385 + $f * 42)
    }

    $nRect = [System.Drawing.Rectangle]::new($mx + 20, 3625, 840, 45)
    $nPath = Get-RoundedRectPath $nRect 8
    $nBg = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(40, $mo.color.R, $mo.color.G, $mo.color.B))
    $g.FillPath($nBg, $nPath)
    $g.DrawString($mo.note, $fTech, $mColBrush, $mx + 35, 3638)
    $nBg.Dispose(); $nPath.Dispose(); $mColBrush.Dispose()

    $mBg.Dispose(); $mPen.Dispose(); $mPath.Dispose()
}

# Right: Razorpay Escrow & APIs
$escRect = [System.Drawing.Rectangle]::new(5000, 3190, 2440, 540)
$escPath = Get-RoundedRectPath $escRect 20
$escBrush = [System.Drawing.SolidBrush]::new($cardBgColor)
$g.FillPath($escBrush, $escPath)
$g.DrawPath($srvPen, $escPath)
$g.FillRectangle($bAmber, 5020, 3190, 2400, 8)

$g.DrawString("Razorpay Escrow & External API Gateways", $fCardTitle, $bWhite, 5040, 3220)
$g.DrawString("CRYPTOGRAPHIC ESCROW LIFECYCLE & INSTANT UPI PAYOUT", $fCardSub, $bAmber, 5040, 3265)

$escItems = @(
    "• Phase 1: POST /api/create-order generates Razorpay order; funds locked in ESCROW_LOCKED.",
    "• Verification: Webhook HMAC-SHA256 signature verification prevents client spoofing.",
    "• Phase 2: Citizen inspects work & signs on canvas; escrow unlocks & settles to worker UPI."
)
for ($it = 0; $it -lt $escItems.Count; $it++) {
    $g.DrawString($escItems[$it], $fBody, $bLightSlate, 5040, 3315 + $it * 48)
}

$extBoxRect = [System.Drawing.Rectangle]::new(5040, 3490, 2360, 210)
$extBoxPath = Get-RoundedRectPath $extBoxRect 14
$extBoxBg = [System.Drawing.SolidBrush]::new($cardInnerColor)
$g.FillPath($extBoxBg, $extBoxPath)
$g.DrawString("CONNECTED THIRD-PARTY SERVICES:", $fBadge, $bCyan, 5065, 3510)
$g.DrawString("• Google Maps Platform: Geocoding & JavaScript SDK (Zero-Downtime Leaflet OSM Fallback)", $fBody, $bWhite, 5065, 3550)
$g.DrawString("• Razorpay Web Checkout: Official SDK supporting UPI (GPay/PhonePe), Cards, NetBanking", $fBody, $bWhite, 5065, 3600)
$g.DrawString("• SMS Carrier Transport: Twilio REST API / Fast2SMS / MSG91 carrier SMS routing", $fBody, $bWhite, 5065, 3650)
$extBoxBg.Dispose(); $extBoxPath.Dispose()

Write-Host "Rendering Bottom Slide Bar..."
# ==========================================
# FOOTER SLIDE BAR
# ==========================================
$footRect = [System.Drawing.Rectangle]::new(200, 3820, 7280, 380)
$footPath = Get-RoundedRectPath $footRect 24
$g.FillPath($t1Bg, $footPath)
$g.DrawPath($hdrPen, $footPath)
$stripeBrush2 = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    [System.Drawing.Point]::new(200, 3820),
    [System.Drawing.Point]::new(7480, 3820),
    $cBlue, $cEmerald
)
$g.FillRectangle($stripeBrush2, 200, 3820, 7280, 8)
$stripeBrush2.Dispose()

$g.DrawString("SYSTEM QUALITY ATTRIBUTES & NON-FUNCTIONAL REQUIREMENTS (NFR):", $fBadge, $bWhite, 250, 3855)

$nfrs = @(
    @{
        title="HIGH AVAILABILITY & FAULT TOLERANCE"; color=$cBlue;
        desc="Zero-downtime dual-engine mapping failover (Google Maps --> Leaflet/OSM). In-memory mock fallback guarantees resilience against DB hiccups."
    },
    @{
        title="ZERO-TRUST SECURITY & ANTI-SCAM"; color=$cEmerald;
        desc="Irreversible bcrypt salted hashing, stateless JWT authorization, 4-digit doorstep physical OTP handshake & cryptographic canvas signatures."
    },
    @{
        title="HORIZONTAL CONCURRENCY & SPEED"; color=$cAmber;
        desc="Node.js asynchronous event-loop architecture handles thousands of concurrent citizens; Socket.io isolated rooms deliver sub-50ms live updates."
    }
)

for ($n = 0; $n -lt 3; $n++) {
    $nf = $nfrs[$n]
    $nx = 250 + $n * (2400 + 40)
    $nColBrush = [System.Drawing.SolidBrush]::new($nf.color)
    $g.DrawString($nf.title, $fCardSub, $nColBrush, $nx, 3905)
    
    $sfNFR = [System.Drawing.StringFormat]::new()
    $nfrRectF = [System.Drawing.RectangleF]::new($nx, 3945, 2360, 120)
    $g.DrawString($nf.desc, $fBody, $bLightSlate, $nfrRectF, $sfNFR)
    $sfNFR.Dispose(); $nColBrush.Dispose()
}

$divFoot = [System.Drawing.Pen]::new($darkBorder, 1.5)
$g.DrawLine($divFoot, 250, 4110, 7430, 4110)
$divFoot.Dispose()

$g.DrawString("CONFIDENTIAL & PROPRIETARY  •  GECON WEFIX MUNICIPAL WORKFLOW PLATFORM  •  SYSTEM DESIGN ARCHITECTURE SLIDE", $fFooter, $bDarkSlate, 250, 4135)
$sfRight = [System.Drawing.StringFormat]::new()
$sfRight.Alignment = [System.Drawing.StringAlignment]::Far
$g.DrawString("NATIVE 8K ULTRA-HD (7680 × 4320 px @ 300 DPI)  •  OPTIMIZED FOR POWERPOINT", $fFooter, $bEmerald, [System.Drawing.RectangleF]::new(250, 4135, 7180, 50), $sfRight)
$sfRight.Dispose()

Write-Host "Saving 8K System Design PNG..."
$destPng = "C:\Users\ADMIN\Downloads\nexus-wefix-workflow\nexus_wefix_system_design_8k.png"
$bmp.Save($destPng, [System.Drawing.Imaging.ImageFormat]::Png)

Write-Host "Cleaning up resources..."
$g.Dispose()
$bmp.Dispose()
$bWhite.Dispose(); $bSlate.Dispose(); $bLightSlate.Dispose(); $bDarkSlate.Dispose()
$bEmerald.Dispose(); $bCyan.Dispose(); $bAmber.Dispose(); $bPurple.Dispose(); $bBlue.Dispose(); $bPink.Dispose()

Write-Host "SUCCESS: 8K System Design PNG generated at $destPng!"
