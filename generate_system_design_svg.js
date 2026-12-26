const fs = require('fs');

const width = 7680;
const height = 4320;

function esc(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const cardBorder = '#233876';

// Colors
const cBlue = '#38BDF8';
const cEmerald = '#10B981';
const cCyan = '#06B6D4';
const cAmber = '#F59E0B';
const cPurple = '#A855F7';
const cPink = '#EC4899';
const cIndigo = '#6366F1';

let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="background-color: #070D1E; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#050A18"/>
      <stop offset="50%" stop-color="#091226"/>
      <stop offset="100%" stop-color="#050916"/>
    </linearGradient>

    <linearGradient id="flowLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#38BDF8"/>
      <stop offset="33%" stop-color="#10B981"/>
      <stop offset="66%" stop-color="#A855F7"/>
      <stop offset="100%" stop-color="#F59E0B"/>
    </linearGradient>

    <linearGradient id="cardGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(18, 32, 66, 0.95)"/>
      <stop offset="100%" stop-color="rgba(11, 20, 42, 0.95)"/>
    </linearGradient>

    <linearGradient id="tierGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="rgba(30, 41, 59, 0.7)"/>
      <stop offset="100%" stop-color="rgba(15, 23, 42, 0.7)"/>
    </linearGradient>

    <filter id="cardShadow" x="-10%" y="-10%" width="120%" height="125%">
      <feDropShadow dx="0" dy="16" stdDeviation="24" flood-color="#000000" flood-opacity="0.6"/>
    </filter>

    <marker id="arrowCyan" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#06B6D4" />
    </marker>
    <marker id="arrowGreen" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#10B981" />
    </marker>
    <marker id="arrowPurple" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#A855F7" />
    </marker>
  </defs>

  <!-- Background -->
  <rect width="${width}" height="${height}" fill="url(#bgGrad)"/>

  <!-- Tech Grid Lines -->
  <g opacity="0.07" stroke="#38BDF8" stroke-width="2">
`;

for (let x = 0; x < width; x += 160) {
  svg += `    <line x1="${x}" y1="0" x2="${x}" y2="${height}"/>\n`;
}
for (let y = 0; y < height; y += 160) {
  svg += `    <line x1="0" y1="${y}" x2="${width}" y2="${y}"/>\n`;
}

svg += `  </g>

  <!-- ========================================== -->
  <!-- HEADER BANNER                              -->
  <!-- ========================================== -->
  <g transform="translate(200, 140)">
    <rect width="7280" height="420" rx="28" fill="url(#cardGrad)" stroke="#233876" stroke-width="4" filter="url(#cardShadow)"/>
    <rect width="7280" height="12" rx="6" fill="url(#flowLineGrad)"/>

    <!-- Left Badges & Titles -->
    <g transform="translate(60, 50)">
      <rect x="0" y="0" width="350" height="48" rx="12" fill="rgba(56, 189, 248, 0.2)" stroke="#38BDF8" stroke-width="2"/>
      <text x="175" y="32" fill="#38BDF8" font-size="22" font-weight="800" letter-spacing="2" text-anchor="middle">SYSTEM DESIGN SPEC</text>

      <rect x="370" y="0" width="370" height="48" rx="12" fill="rgba(16, 185, 129, 0.2)" stroke="#10B981" stroke-width="2"/>
      <text x="555" y="32" fill="#10B981" font-size="22" font-weight="800" letter-spacing="2" text-anchor="middle">5-TIER ENTERPRISE STACK</text>

      <rect x="760" y="0" width="340" height="48" rx="12" fill="rgba(168, 85, 247, 0.2)" stroke="#A855F7" stroke-width="2"/>
      <text x="930" y="32" fill="#A855F7" font-size="22" font-weight="800" letter-spacing="2" text-anchor="middle">8K PRESENTATION SLIDE</text>

      <text x="0" y="140" fill="#FFFFFF" font-size="68" font-weight="900" letter-spacing="-1">
        GECON / NEXUS WeFix <tspan fill="#38BDF8">|</tspan> <tspan fill="#10B981">DISTRIBUTED SYSTEM DESIGN &amp; ARCHITECTURE</tspan>
      </text>
      <text x="0" y="210" fill="#94A3B8" font-size="34" font-weight="500">
        High-Availability Event-Driven Architecture: Real-Time Sockets, Dual Geospatial Mapping, Geo-AI Haversine Core &amp; Escrow Gateway
      </text>

      <!-- Subtitle metadata chips -->
      <g transform="translate(0, 260)">
        <text x="0" y="45" fill="#64748B" font-size="24" font-weight="700" letter-spacing="1">ARCH PATTERN:</text>
        <text x="190" y="45" fill="#F1F5F9" font-size="26" font-weight="600">Event-Driven MVC + WebSockets</text>
        <circle cx="650" cy="38" r="5" fill="#38BDF8"/>
        <text x="675" y="45" fill="#F1F5F9" font-size="26" font-weight="600">Node.js 20+ Runtime</text>
        <circle cx="1000" cy="38" r="5" fill="#38BDF8"/>
        <text x="1025" y="45" fill="#F1F5F9" font-size="26" font-weight="600">Express 5.2 Modular Router</text>
        <circle cx="1450" cy="38" r="5" fill="#38BDF8"/>
        <text x="1475" y="45" fill="#F1F5F9" font-size="26" font-weight="600">MongoDB 2dsphere GeoJSON</text>
        <circle cx="1920" cy="38" r="5" fill="#38BDF8"/>
        <text x="1945" y="45" fill="#F1F5F9" font-size="26" font-weight="600">Tesseract.js WASM OCR</text>
      </g>
    </g>

    <!-- Right KPI Cards -->
    <g transform="translate(4800, 60)">
      <rect x="0" y="0" width="560" height="300" rx="20" fill="rgba(10, 20, 45, 0.85)" stroke="#1E293B" stroke-width="3"/>
      <text x="40" y="70" fill="#38BDF8" font-size="58" font-weight="900">0% Downtime</text>
      <text x="40" y="125" fill="#F1F5F9" font-size="25" font-weight="800">HYBRID MAPPING FAILOVER</text>
      <text x="40" y="175" fill="#94A3B8" font-size="20" font-weight="500">Google Maps Platform JavaScript API with automatic Leaflet.js / OSM failover.</text>

      <rect x="600" y="0" width="560" height="300" rx="20" fill="rgba(10, 20, 45, 0.85)" stroke="#1E293B" stroke-width="3"/>
      <text x="640" y="70" fill="#10B981" font-size="58" font-weight="900">&lt; 50 ms</text>
      <text x="640" y="125" fill="#F1F5F9" font-size="25" font-weight="800">BIDIRECTIONAL LATENCY</text>
      <text x="640" y="175" fill="#94A3B8" font-size="20" font-weight="500">Socket.io WebSocket rooms stream scooter coordinates &amp; status live.</text>

      <rect x="1200" y="0" width="560" height="300" rx="20" fill="rgba(10, 20, 45, 0.85)" stroke="#1E293B" stroke-width="3"/>
      <text x="1240" y="70" fill="#A855F7" font-size="58" font-weight="900">&lt; 1 ms</text>
      <text x="1240" y="125" fill="#F1F5F9" font-size="25" font-weight="800">SPATIAL QUERY EXECUTION</text>
      <text x="1240" y="175" fill="#94A3B8" font-size="20" font-weight="500">MongoDB 2dsphere indexing with spherical geometry query support.</text>
    </g>
  </g>

  <!-- =============================================================== -->
  <!-- TIER 1: CLIENT PRESENTATION & USER SURFACES (Y = 620 to 1180)    -->
  <!-- =============================================================== -->
  <g transform="translate(200, 620)">
    <!-- Tier Container -->
    <rect width="7280" height="570" rx="24" fill="url(#tierGrad)" stroke="#1E293B" stroke-width="2"/>
    <text x="40" y="50" fill="#38BDF8" font-size="26" font-weight="800" letter-spacing="2">TIER 01: CLIENT APPLICATION &amp; PRESENTATION SURFACES</text>

    <!-- Client 1: Citizen SPA -->
    <g transform="translate(40, 80)">
      <rect width="2340" height="450" rx="20" fill="url(#cardGrad)" stroke="#233876" stroke-width="3"/>
      <rect width="2340" height="8" rx="4" fill="#38BDF8"/>
      
      <g transform="translate(35, 45)">
        <text x="0" y="0" font-size="34">🧑‍💼</text>
        <text x="50" y="-4" fill="#FFFFFF" font-size="30" font-weight="800">Citizen / Customer Single Page App (SPA)</text>
        <rect x="2340 - 320" y="-30" width="230" height="38" rx="10" fill="rgba(56, 189, 248, 0.2)" stroke="#38BDF8" stroke-width="1.5"/>
        <text x="2340 - 205" y="-6" fill="#38BDF8" font-size="18" font-weight="800" text-anchor="middle">WEB / MOBILE PWA</text>

        <line x1="0" y1="20" x2="2270" y2="20" stroke="#1E293B" stroke-width="2"/>

        <g transform="translate(0, 50)">
          <text x="0" y="0" fill="#E2E8F0" font-size="22" font-weight="600">Technologies: Semantic HTML5 • Vanilla JavaScript (ES6+) • Tailwind CSS v3 • Canvas API</text>
          
          <rect x="0" y="25" width="2270" height="150" rx="14" fill="rgba(8, 15, 35, 0.7)" stroke="#1E293B" stroke-width="1.5"/>
          <text x="25" y="65" fill="#94A3B8" font-size="20">• Doorstep Geo-Pinning: Google Maps Platform API with automatic Leaflet.js / OpenStreetMap failover.</text>
          <text x="25" y="105" fill="#94A3B8" font-size="20">• Interactive Canvas Touch Signature pad capturing Base64 JSON customer proof upon job completion.</text>
          <text x="25" y="145" fill="#94A3B8" font-size="20">• Real-Time Tracking Radar: Listens on customer:technician_moved WebSocket events with smooth vehicle rotation.</text>

          <rect x="0" y="195" width="2270" height="45" rx="10" fill="rgba(15, 23, 42, 0.9)" stroke="#334155" stroke-width="1"/>
          <text x="20" y="224" fill="#38BDF8" font-size="18" font-weight="700">CORE MODULES: AuthModal • ServiceCatalog • MapBooking • LiveRadarMap • SignaturePad • RazorpayCheckout</text>
        </g>
      </g>
    </g>

    <!-- Client 2: Worker Mobile PWA -->
    <g transform="translate(2470, 80)">
      <rect width="2340" height="450" rx="20" fill="url(#cardGrad)" stroke="#233876" stroke-width="3"/>
      <rect width="2340" height="8" rx="4" fill="#A855F7"/>
      
      <g transform="translate(35, 45)">
        <text x="0" y="0" font-size="34">🛵</text>
        <text x="50" y="-4" fill="#FFFFFF" font-size="30" font-weight="800">Technician Mobile Handheld Terminal (PWA)</text>
        <rect x="2340 - 320" y="-30" width="230" height="38" rx="10" fill="rgba(168, 85, 247, 0.2)" stroke="#A855F7" stroke-width="1.5"/>
        <text x="2340 - 205" y="-6" fill="#A855F7" font-size="18" font-weight="800" text-anchor="middle">FIELD PWA ENGINE</text>

        <line x1="0" y1="20" x2="2270" y2="20" stroke="#1E293B" stroke-width="2"/>

        <g transform="translate(0, 50)">
          <text x="0" y="0" fill="#E2E8F0" font-size="22" font-weight="600">Technologies: HTML5 Geolocation API • Web Audio API • Tesseract.js WASM • Mobile Camera</text>
          
          <rect x="0" y="25" width="2270" height="150" rx="14" fill="rgba(8, 15, 35, 0.7)" stroke="#1E293B" stroke-width="1.5"/>
          <text x="25" y="65" fill="#94A3B8" font-size="20">• 1Hz GPS Transmitter: Emits worker:update_location (lat, lng, speed, heading) continuously while in transit.</text>
          <text x="25" y="105" fill="#94A3B8" font-size="20">• Synchronized 60-second Job Offer countdown modal with looping synthesized Web Audio alerting chime.</text>
          <text x="25" y="145" fill="#94A3B8" font-size="20">• Doorstep Anti-Scam OTP verification keypad and camera upload for before/after repair proof photos.</text>

          <rect x="0" y="195" width="2270" height="45" rx="10" fill="rgba(15, 23, 42, 0.9)" stroke="#334155" stroke-width="1"/>
          <text x="20" y="224" fill="#A855F7" font-size="18" font-weight="700">CORE MODULES: OfferModalTimer • GpsBroadcaster • MilestoneStepper • OtpValidator • CameraUploadModal</text>
        </g>
      </g>
    </g>

    <!-- Client 3: Admin & Supervisor Console -->
    <g transform="translate(4900, 80)">
      <rect width="2340" height="450" rx="20" fill="url(#cardGrad)" stroke="#233876" stroke-width="3"/>
      <rect width="2340" height="8" rx="4" fill="#F59E0B"/>
      
      <g transform="translate(35, 45)">
        <text x="0" y="0" font-size="34">🏛️</text>
        <text x="50" y="-4" fill="#FFFFFF" font-size="30" font-weight="800">Municipal Admin &amp; Supervisor BI Console</text>
        <rect x="2340 - 320" y="-30" width="230" height="38" rx="10" fill="rgba(245, 158, 11, 0.2)" stroke="#F59E0B" stroke-width="1.5"/>
        <text x="2340 - 205" y="-6" fill="#F59E0B" font-size="18" font-weight="800" text-anchor="middle">SUPERVISOR OPS</text>

        <line x1="0" y1="20" x2="2270" y2="20" stroke="#1E293B" stroke-width="2"/>

        <g transform="translate(0, 50)">
          <text x="0" y="0" fill="#E2E8F0" font-size="22" font-weight="600">Technologies: jsPDF v2.5.1 • jsPDF-AutoTable • Charting / Density Heatmaps • Audit Views</text>
          
          <rect x="0" y="25" width="2270" height="150" rx="14" fill="rgba(8, 15, 35, 0.7)" stroke="#1E293B" stroke-width="1.5"/>
          <text x="25" y="65" fill="#94A3B8" font-size="20">• Real-Time Dispatch Triage: Live SLA compliance board with manual technician override for emergencies.</text>
          <text x="25" y="105" fill="#94A3B8" font-size="20">• Municipal Ward Density Heatmaps: Spatial analysis of service volume, technician coverage &amp; demand spikes.</text>
          <text x="25" y="145" fill="#94A3B8" font-size="20">• One-Click BI PDF Export: Automated generation of signed municipal governance audit reports &amp; invoices.</text>

          <rect x="0" y="195" width="2270" height="45" rx="10" fill="rgba(15, 23, 42, 0.9)" stroke="#334155" stroke-width="1"/>
          <text x="20" y="224" fill="#F59E0B" font-size="18" font-weight="700">CORE MODULES: SlaMonitor • DispatchConsole • HeatmapViewer • ComplaintDesk • PdfExportEngine</text>
        </g>
      </g>
    </g>
  </g>

  <!-- Connectors from Tier 1 to Tier 2 -->
  <g stroke="#38BDF8" stroke-width="4" stroke-dasharray="8 6" opacity="0.6">
    <line x1="1370" y1="1190" x2="1370" y2="1245" marker-end="url(#arrowCyan)"/>
    <line x1="3640" y1="1190" x2="3640" y2="1245" marker-end="url(#arrowCyan)"/>
    <line x1="6070" y1="1190" x2="6070" y2="1245" marker-end="url(#arrowCyan)"/>
  </g>

  <!-- =============================================================== -->
  <!-- TIER 2: NETWORKING, EDGE ROUTING & GATEWAY (Y = 1250 to 1750)     -->
  <!-- =============================================================== -->
  <g transform="translate(200, 1250)">
    <rect width="7280" height="500" rx="24" fill="url(#tierGrad)" stroke="#1E293B" stroke-width="2"/>
    <text x="40" y="50" fill="#10B981" font-size="26" font-weight="800" letter-spacing="2">TIER 02: NETWORKING, EDGE GATEWAY &amp; SECURITY INFRASTRUCTURE</text>

    <!-- 4 Security & Gateway Blocks -->
    <g transform="translate(40, 80)">
      <!-- Block 1: Cloudflare Tunnel & Reverse Proxy -->
      <g transform="translate(0, 0)">
        <rect width="1740" height="380" rx="18" fill="url(#cardGrad)" stroke="#233876" stroke-width="2.5"/>
        <rect width="1740" height="8" rx="4" fill="#10B981"/>
        <g transform="translate(30, 40)">
          <text x="0" y="0" font-size="28">🌐</text>
          <text x="45" y="-2" fill="#FFFFFF" font-size="24" font-weight="800">Edge Gateway &amp; Tunnel</text>
          <line x1="0" y1="20" x2="1680" y2="20" stroke="#1E293B" stroke-width="1.5"/>
          <text x="0" y="55" fill="#38BDF8" font-size="19" font-weight="700">Cloudflare Tunnel • HTTPS • Reverse Proxy</text>
          <text x="0" y="95" fill="#94A3B8" font-size="19">• Zero-config public HTTPS tunnel for mobile devices.</text>
          <text x="0" y="130" fill="#94A3B8" font-size="19">• CORS configuration with origin allowlisting.</text>
          <text x="0" y="165" fill="#94A3B8" font-size="19">• Global SSL/TLS encryption terminating at edge.</text>
          <text x="0" y="200" fill="#94A3B8" font-size="19">• Automated port forwarding to 127.0.0.1:3000.</text>
          <rect x="0" y="235" width="1680" height="40" rx="8" fill="rgba(16, 185, 129, 0.15)"/>
          <text x="15" y="260" fill="#10B981" font-size="16" font-weight="700">CONFIG: npx cloudflared tunnel --url http://127.0.0.1:3000</text>
        </g>
      </g>

      <!-- Block 2: JWT & RBAC Auth Middleware -->
      <g transform="translate(1820, 0)">
        <rect width="1740" height="380" rx="18" fill="url(#cardGrad)" stroke="#233876" stroke-width="2.5"/>
        <rect width="1740" height="8" rx="4" fill="#38BDF8"/>
        <g transform="translate(30, 40)">
          <text x="0" y="0" font-size="28">🛡️</text>
          <text x="45" y="-2" fill="#FFFFFF" font-size="24" font-weight="800">Authentication &amp; RBAC</text>
          <line x1="0" y1="20" x2="1680" y2="20" stroke="#1E293B" stroke-width="1.5"/>
          <text x="0" y="55" fill="#38BDF8" font-size="19" font-weight="700">JWT HMAC-SHA256 • bcryptjs (10 Rounds)</text>
          <text x="0" y="95" fill="#94A3B8" font-size="19">• Stateless bearer tokens with 30-day expiration.</text>
          <text x="0" y="130" fill="#94A3B8" font-size="19">• protect middleware verifies Bearer token signatures.</text>
          <text x="0" y="165" fill="#94A3B8" font-size="19">• authorize('admin', 'worker', 'customer') RBAC gates.</text>
          <text x="0" y="200" fill="#94A3B8" font-size="19">• One-way salted hash prevents credential leaks.</text>
          <rect x="0" y="235" width="1680" height="40" rx="8" fill="rgba(56, 189, 248, 0.15)"/>
          <text x="15" y="260" fill="#38BDF8" font-size="16" font-weight="700">MIDDLEWARE: verifyToken(req, res, next) &amp; checkRole()</text>
        </g>
      </g>

      <!-- Block 3: SMS Carrier OTP Gateway -->
      <g transform="translate(3640, 0)">
        <rect width="1740" height="380" rx="18" fill="url(#cardGrad)" stroke="#233876" stroke-width="2.5"/>
        <rect width="1740" height="8" rx="4" fill="#F59E0B"/>
        <g transform="translate(30, 40)">
          <text x="0" y="0" font-size="28">📲</text>
          <text x="45" y="-2" fill="#FFFFFF" font-size="24" font-weight="800">Multi-Factor SMS Gateway</text>
          <line x1="0" y1="20" x2="1680" y2="20" stroke="#1E293B" stroke-width="1.5"/>
          <text x="0" y="55" fill="#F59E0B" font-size="19" font-weight="700">Twilio / Fast2SMS / MSG91 Layer</text>
          <text x="0" y="95" fill="#94A3B8" font-size="19">• Cryptographic randomInt(100000, 999999) generator.</text>
          <text x="0" y="130" fill="#94A3B8" font-size="19">• Stored as one-way SHA-256 hashes in database.</text>
          <text x="0" y="165" fill="#94A3B8" font-size="19">• Strict 30s resend cooldown &amp; 5-attempt rate limiter.</text>
          <text x="0" y="200" fill="#94A3B8" font-size="19">• Self-purging records via MongoDB TTL indexing.</text>
          <rect x="0" y="235" width="1680" height="40" rx="8" fill="rgba(245, 158, 11, 0.15)"/>
          <text x="15" y="260" fill="#F59E0B" font-size="16" font-weight="700">ENDPOINTS: POST /api/otp/send &amp; POST /api/otp/verify</text>
        </g>
      </g>

      <!-- Block 4: Multer Secure Upload Gateway -->
      <g transform="translate(5460, 0)">
        <rect width="1740" height="380" rx="18" fill="url(#cardGrad)" stroke="#233876" stroke-width="2.5"/>
        <rect width="1740" height="8" rx="4" fill="#EC4899"/>
        <g transform="translate(30, 40)">
          <text x="0" y="0" font-size="28">📁</text>
          <text x="45" y="-2" fill="#FFFFFF" font-size="24" font-weight="800">Secure File Upload Engine</text>
          <line x1="0" y1="20" x2="1680" y2="20" stroke="#1E293B" stroke-width="1.5"/>
          <text x="0" y="55" fill="#EC4899" font-size="19" font-weight="700">Multer DiskStorage • MIME Whitelist</text>
          <text x="0" y="95" fill="#94A3B8" font-size="19">• Strict MIME check: jpeg, png, webp, and pdf only.</text>
          <text x="0" y="130" fill="#94A3B8" font-size="19">• 10MB per-file upload payload ceiling enforcement.</text>
          <text x="0" y="165" fill="#94A3B8" font-size="19">• Cryptographically randomized disk file naming.</text>
          <text x="0" y="200" fill="#94A3B8" font-size="19">• Isolated persistent /uploads/ volume mounting.</text>
          <rect x="0" y="235" width="1680" height="40" rx="8" fill="rgba(236, 72, 153, 0.15)"/>
          <text x="15" y="260" fill="#EC4899" font-size="16" font-weight="700">ENDPOINTS: POST /api/upload (Proof &amp; KYC Storage)</text>
        </g>
      </g>
    </g>
  </g>

  <!-- Connectors from Tier 2 to Tier 3 -->
  <g stroke="#10B981" stroke-width="4" stroke-dasharray="8 6" opacity="0.6">
    <line x1="1070" y1="1750" x2="1070" y2="1815" marker-end="url(#arrowGreen)"/>
    <line x1="2890" y1="1750" x2="2890" y2="1815" marker-end="url(#arrowGreen)"/>
    <line x1="4710" y1="1750" x2="4710" y2="1815" marker-end="url(#arrowGreen)"/>
    <line x1="6530" y1="1750" x2="6530" y2="1815" marker-end="url(#arrowGreen)"/>
  </g>

  <!-- =============================================================== -->
  <!-- TIER 3: CORE APPLICATION & REAL-TIME WEBSOCKET (Y = 1820-2440)  -->
  <!-- =============================================================== -->
  <g transform="translate(200, 1820)">
    <rect width="7280" height="620" rx="24" fill="url(#tierGrad)" stroke="#1E293B" stroke-width="2"/>
    <text x="40" y="50" fill="#10B981" font-size="26" font-weight="800" letter-spacing="2">TIER 03: CORE APPLICATION SERVER &amp; REAL-TIME WEBSOCKET ENGINE</text>

    <!-- Node.js Engine Card (Left Half) -->
    <g transform="translate(40, 80)">
      <rect width="3540" height="500" rx="20" fill="url(#cardGrad)" stroke="#233876" stroke-width="3"/>
      <rect width="3540" height="8" rx="4" fill="#10B981"/>
      <g transform="translate(40, 45)">
        <text x="0" y="0" font-size="36">⚡</text>
        <text x="55" y="-4" fill="#FFFFFF" font-size="30" font-weight="800">Node.js 20+ Runtime &amp; Express.js 5.2 MVC Server</text>
        <line x1="0" y1="20" x2="3460" y2="20" stroke="#1E293B" stroke-width="2"/>

        <g transform="translate(0, 50)">
          <text x="0" y="0" fill="#E2E8F0" font-size="22" font-weight="600">Non-blocking asynchronous event loop handling high-concurrency ticket streams &amp; telemetry</text>
          
          <rect x="0" y="25" width="3460" height="200" rx="14" fill="rgba(8, 15, 35, 0.7)" stroke="#1E293B" stroke-width="1.5"/>
          <text x="30" y="65" fill="#38BDF8" font-size="20" font-weight="700">REST API CONTROLLER ROUTES:</text>
          <text x="30" y="105" fill="#94A3B8" font-size="19">• /api/auth: Worker &amp; citizen credentials registration, bcrypt verification, and JWT session issuance.</text>
          <text x="30" y="140" fill="#94A3B8" font-size="19">• /api/workers: Dynamic status querying (isOnline), certified trade taxonomies, and live radius lookups.</text>
          <text x="30" y="175" fill="#94A3B8" font-size="19">• /api/bookings: Ticket progression state machine, doorstep OTP verification, customer digital signature binding.</text>
          <text x="30" y="210" fill="#94A3B8" font-size="19">• /api/complaints: 5-Day Free Warranty automated rework dispatch tickets (CMP-XXXXX) at cost: 0.</text>

          <rect x="0" y="240" width="3460" height="85" rx="12" fill="rgba(16, 185, 129, 0.15)" stroke="#10B981" stroke-width="1.5"/>
          <text x="25" y="275" fill="#10B981" font-size="20" font-weight="800">LIFECYCLE STATE MACHINE (FSM):</text>
          <text x="25" y="310" fill="#E2E8F0" font-size="19">CREATED  &rarr;  DISPATCHED  &rarr;  ACCEPTED  &rarr;  IN_TRANSIT  &rarr;  ARRIVED  &rarr;  WORKING  &rarr;  COMPLETED  &rarr;  SETTLED</text>
        </g>
      </g>
    </g>

    <!-- Socket.io WebSocket Engine (Right Half) -->
    <g transform="translate(3700, 80)">
      <rect width="3540" height="500" rx="20" fill="url(#cardGrad)" stroke="#233876" stroke-width="3"/>
      <rect width="3540" height="8" rx="4" fill="#06B6D4"/>
      <g transform="translate(40, 45)">
        <text x="0" y="0" font-size="36">📡</text>
        <text x="55" y="-4" fill="#FFFFFF" font-size="30" font-weight="800">Socket.io (v4.8.4) Real-Time WebSocket Telemetry Cluster</text>
        <line x1="0" y1="20" x2="3460" y2="20" stroke="#1E293B" stroke-width="2"/>

        <g transform="translate(0, 50)">
          <text x="0" y="0" fill="#E2E8F0" font-size="22" font-weight="600">Sub-50ms bidirectional real-time channels with automatic fallback to HTTP long-polling</text>
          
          <rect x="0" y="25" width="3460" height="200" rx="14" fill="rgba(8, 15, 35, 0.7)" stroke="#1E293B" stroke-width="1.5"/>
          <text x="30" y="65" fill="#06B6D4" font-size="20" font-weight="700">DISTRIBUTED SOCKET EVENTS &amp; PAYLOAD BUS:</text>
          <text x="30" y="105" fill="#94A3B8" font-size="19">• join: Client connects to isolated channel room:booking:WX-XXXXX for private ticket telemetry.</text>
          <text x="30" y="140" fill="#94A3B8" font-size="19">• worker:update_location: Ingests 1Hz GPS telemetry (lat, lng, speed, heading) and updates DB.</text>
          <text x="30" y="175" fill="#94A3B8" font-size="19">• customer:technician_moved: Broadcasts live marker update &amp; bearing rotation to citizen map view.</text>
          <text x="30" y="210" fill="#94A3B8" font-size="19">• admin:dispatch_job &amp; worker:decision: 60s countdown synchronization &amp; acceptance handshake.</text>

          <rect x="0" y="240" width="3460" height="85" rx="12" fill="rgba(6, 182, 212, 0.15)" stroke="#06B6D4" stroke-width="1.5"/>
          <text x="25" y="275" fill="#06B6D4" font-size="20" font-weight="800">ISOLATED ROOMS &amp; BROADCAST CHANNELS:</text>
          <text x="25" y="310" fill="#E2E8F0" font-size="19">booking:{id} (Private Track)  •  workers:available (Broadcast)  •  admin:alerts (Supervisor SLA Stream)</text>
        </g>
      </g>
    </g>
  </g>

  <!-- Connectors from Tier 3 to Tier 4 -->
  <g stroke="#A855F7" stroke-width="4" stroke-dasharray="8 6" opacity="0.6">
    <line x1="1810" y1="2440" x2="1810" y2="2505" marker-end="url(#arrowPurple)"/>
    <line x1="5470" y1="2440" x2="5470" y2="2505" marker-end="url(#arrowPurple)"/>
  </g>

  <!-- =============================================================== -->
  <!-- TIER 4: AI, ML & SPATIAL INTELLIGENCE ENGINES (Y = 2510-3110)   -->
  <!-- =============================================================== -->
  <g transform="translate(200, 2510)">
    <rect width="7280" height="600" rx="24" fill="url(#tierGrad)" stroke="#1E293B" stroke-width="2"/>
    <text x="40" y="50" fill="#A855F7" font-size="26" font-weight="800" letter-spacing="2">TIER 04: AI, COMPUTER VISION &amp; SPATIAL INTELLIGENCE ENGINES</text>

    <!-- 3 AI Engine Cards -->
    <g transform="translate(40, 80)">
      <!-- AI Engine 1: Haversine Geo-AI Dispatch -->
      <g transform="translate(0, 0)">
        <rect width="2340" height="480" rx="20" fill="url(#cardGrad)" stroke="#233876" stroke-width="3"/>
        <rect width="2340" height="8" rx="4" fill="#10B981"/>
        <g transform="translate(35, 45)">
          <text x="0" y="0" font-size="34">🧠</text>
          <text x="50" y="-4" fill="#FFFFFF" font-size="28" font-weight="800">Haversine Geo-AI Dispatch Algorithm</text>
          <line x1="0" y1="20" x2="2270" y2="20" stroke="#1E293B" stroke-width="1.5"/>

          <g transform="translate(0, 45)">
            <text x="0" y="0" fill="#38BDF8" font-size="20" font-weight="700">Geodesic Spherical Distance Formula (R = 6371 km)</text>
            <rect x="0" y="20" width="2270" height="90" rx="12" fill="rgba(16, 185, 129, 0.15)" stroke="#10B981" stroke-width="1.5"/>
            <text x="25" y="55" fill="#10B981" font-size="21" font-weight="700" font-family="Consolas, monospace">d = 2 · R · atan2(√a, √(1-a))</text>
            <text x="25" y="90" fill="#94A3B8" font-size="18" font-family="Consolas, monospace">where a = sin²(Δlat/2) + cos(lat1)·cos(lat2)·sin²(Δlon/2)</text>

            <rect x="0" y="125" width="2270" height="150" rx="14" fill="rgba(8, 15, 35, 0.7)" stroke="#1E293B" stroke-width="1.5"/>
            <text x="25" y="55" fill="#FFFFFF" font-size="19" font-weight="700">4-FACTOR OBJECTIVE SCORING FUNCTION:</text>
            <text x="25" y="90" fill="#94A3B8" font-size="18">1. Haversine Distance (d): Minimizes doorstep transit travel time.</text>
            <text x="25" y="120" fill="#94A3B8" font-size="18">2. Skill Certification: Matches category (Plumbing, Electrical, HVAC).</text>
            <text x="25" y="150" fill="#94A3B8" font-size="18">3. Real-Time Availability (isOnline) &amp; 4. Trust Rating (1-5 Star Bayesian average).</text>

            <rect x="0" y="290" width="2270" height="40" rx="8" fill="rgba(15, 23, 42, 0.9)" stroke="#334155" stroke-width="1"/>
            <text x="20" y="316" fill="#10B981" font-size="16" font-weight="700">EXECUTION: Sub-millisecond execution via MongoDB 2dsphere indexing</text>
          </g>
        </g>
      </g>

      <!-- AI Engine 2: Tesseract OCR WASM -->
      <g transform="translate(2470, 0)">
        <rect width="2340" height="480" rx="20" fill="url(#cardGrad)" stroke="#233876" stroke-width="3"/>
        <rect width="2340" height="8" rx="4" fill="#A855F7"/>
        <g transform="translate(35, 45)">
          <text x="0" y="0" font-size="34">👁️</text>
          <text x="50" y="-4" fill="#FFFFFF" font-size="28" font-weight="800">Computer Vision &amp; Aadhaar OCR (Tesseract.js)</text>
          <line x1="0" y1="20" x2="2270" y2="20" stroke="#1E293B" stroke-width="1.5"/>

          <g transform="translate(0, 45)">
            <text x="0" y="0" fill="#A855F7" font-size="20" font-weight="700">Client-Side WebAssembly (WASM) KYC Verification</text>
            <rect x="0" y="20" width="2270" height="90" rx="12" fill="rgba(168, 85, 247, 0.15)" stroke="#A855F7" stroke-width="1.5"/>
            <text x="25" y="55" fill="#A855F7" font-size="20" font-weight="700" font-family="Consolas, monospace">Regex: /\b([0-9]{4})\s+([0-9]{4})\s+([0-9]{4})\b/</text>
            <text x="25" y="90" fill="#94A3B8" font-size="18">UIDAI Tokens: 'Government of India', 'UIDAI', 'Satyameva Jayate'</text>

            <rect x="0" y="125" width="2270" height="150" rx="14" fill="rgba(8, 15, 35, 0.7)" stroke="#1E293B" stroke-width="1.5"/>
            <text x="25" y="55" fill="#FFFFFF" font-size="19" font-weight="700">AUTOMATED WORKER COMPLIANCE PIPELINE:</text>
            <text x="25" y="90" fill="#94A3B8" font-size="18">• Canvas Pre-Processing: Grayscale binarization &amp; adaptive thresholding.</text>
            <text x="25" y="120" fill="#94A3B8" font-size="18">• Zero-Latency Client Inference: Runs locally in browser without cloud fees.</text>
            <text x="25" y="150" fill="#94A3B8" font-size="18">• Auto-flags worker as kycVerified: true in MongoDB upon valid match.</text>

            <rect x="0" y="290" width="2270" height="40" rx="8" fill="rgba(15, 23, 42, 0.9)" stroke="#334155" stroke-width="1"/>
            <text x="20" y="316" fill="#A855F7" font-size="16" font-weight="700">SECURITY: Anti-fraud identity validation preventing impersonation</text>
          </g>
        </g>
      </g>

      <!-- AI Engine 3: NLP Incident Triage -->
      <g transform="translate(4900, 0)">
        <rect width="2340" height="480" rx="20" fill="url(#cardGrad)" stroke="#233876" stroke-width="3"/>
        <rect width="2340" height="8" rx="4" fill="#38BDF8"/>
        <g transform="translate(35, 45)">
          <text x="0" y="0" font-size="34">🤖</text>
          <text x="50" y="-4" fill="#FFFFFF" font-size="28" font-weight="800">Rule-Based NLP Municipal Triage Chatbot</text>
          <line x1="0" y1="20" x2="2270" y2="20" stroke="#1E293B" stroke-width="1.5"/>

          <g transform="translate(0, 45)">
            <text x="0" y="0" fill="#38BDF8" font-size="20" font-weight="700">24/7 Natural Language Incident Analysis &amp; Safety Dispatch</text>
            <rect x="0" y="20" width="2270" height="90" rx="12" fill="rgba(56, 189, 248, 0.15)" stroke="#38BDF8" stroke-width="1.5"/>
            <text x="25" y="55" fill="#38BDF8" font-size="20" font-weight="700">Intent Classification: Hazard Detection &amp; Urgency Ranking</text>
            <text x="25" y="90" fill="#94A3B8" font-size="18">Keywords: 'sparking switch', 'burst pipe', 'gas odor', 'sewage backflow'</text>

            <rect x="0" y="125" width="2270" height="150" rx="14" fill="rgba(8, 15, 35, 0.7)" stroke="#1E293B" stroke-width="1.5"/>
            <text x="25" y="55" fill="#FFFFFF" font-size="19" font-weight="700">EMERGENCY ESCALATION WORKFLOW:</text>
            <text x="25" y="90" fill="#94A3B8" font-size="18">• Automatic immediate guidance (e.g. 'Shut off main water valve!').</text>
            <text x="25" y="120" fill="#94A3B8" font-size="18">• Auto-generates prioritized emergency ticket #NX-HD-XXXXX.</text>
            <text x="25" y="150" fill="#94A3B8" font-size="18">• Direct audio chime &amp; visual pulse injection into municipal admin console.</text>

            <rect x="0" y="290" width="2270" height="40" rx="8" fill="rgba(15, 23, 42, 0.9)" stroke="#334155" stroke-width="1"/>
            <text x="20" y="316" fill="#38BDF8" font-size="16" font-weight="700">SAFETY: Prevents civic infrastructure damage via rapid hazard containment</text>
          </g>
        </g>
      </g>
    </g>
  </g>

  <!-- Connectors from Tier 4 to Tier 5 -->
  <g stroke="#F59E0B" stroke-width="4" stroke-dasharray="8 6" opacity="0.6">
    <line x1="1370" y1="3110" x2="1370" y2="3175" marker-end="url(#arrowCyan)"/>
    <line x1="3640" y1="3110" x2="3640" y2="3175" marker-end="url(#arrowCyan)"/>
    <line x1="6070" y1="3110" x2="6070" y2="3175" marker-end="url(#arrowCyan)"/>
  </g>

  <!-- =============================================================== -->
  <!-- TIER 5: DATA PERSISTENCE, STORAGE & ESCROW (Y = 3180 to 3800)    -->
  <!-- =============================================================== -->
  <g transform="translate(200, 3180)">
    <rect width="7280" height="620" rx="24" fill="url(#tierGrad)" stroke="#1E293B" stroke-width="2"/>
    <text x="40" y="50" fill="#F59E0B" font-size="26" font-weight="800" letter-spacing="2">TIER 05: DATA PERSISTENCE, STORAGE &amp; FINANCIAL ESCROW SETTLEMENT</text>

    <!-- Left Box: MongoDB Schemas & Indexing -->
    <g transform="translate(40, 80)">
      <rect width="4700" height="500" rx="20" fill="url(#cardGrad)" stroke="#233876" stroke-width="3"/>
      <rect width="4700" height="8" rx="4" fill="#10B981"/>
      <g transform="translate(40, 45)">
        <text x="0" y="0" font-size="36">🍃</text>
        <text x="55" y="-4" fill="#FFFFFF" font-size="30" font-weight="800">MongoDB Atlas Database &amp; Mongoose ODM (v9.10.2) Models</text>
        <line x1="0" y1="20" x2="4620" y2="20" stroke="#1E293B" stroke-width="2"/>

        <!-- 5 Model Pills -->
        <g transform="translate(0, 45)">
          <!-- User Model -->
          <g transform="translate(0, 0)">
            <rect width="900" height="370" rx="14" fill="rgba(8, 15, 35, 0.7)" stroke="#1E293B" stroke-width="1.5"/>
            <text x="25" y="40" fill="#38BDF8" font-size="22" font-weight="800">User Model</text>
            <text x="25" y="70" fill="#64748B" font-size="16" font-weight="700">COLLECTION: users</text>
            <line x1="25" y1="85" x2="875" y2="85" stroke="#1E293B" stroke-width="1"/>
            <text x="25" y="120" fill="#CBD5E1" font-size="17">• name: String</text>
            <text x="25" y="155" fill="#CBD5E1" font-size="17">• email: String (unique index)</text>
            <text x="25" y="190" fill="#CBD5E1" font-size="17">• password: (select: false)</text>
            <text x="25" y="225" fill="#CBD5E1" font-size="17">• role: ['customer','worker','admin']</text>
            <text x="25" y="260" fill="#CBD5E1" font-size="17">• addresses: [{ lat, lng, street }]</text>
            <rect x="25" y="295" width="850" height="50" rx="8" fill="rgba(56, 189, 248, 0.15)"/>
            <text x="40" y="327" fill="#38BDF8" font-size="15" font-weight="700">Mongoose Pre-Save: bcryptjs 10 rounds</text>
          </g>

          <!-- Worker Model -->
          <g transform="translate(930, 0)">
            <rect width="900" height="370" rx="14" fill="rgba(8, 15, 35, 0.7)" stroke="#10B981" stroke-width="2"/>
            <text x="25" y="40" fill="#10B981" font-size="22" font-weight="800">Worker Model</text>
            <text x="25" y="70" fill="#10B981" font-size="16" font-weight="700">INDEX: 2dsphere GeoJSON</text>
            <line x1="25" y1="85" x2="875" y2="85" stroke="#1E293B" stroke-width="1"/>
            <text x="25" y="120" fill="#CBD5E1" font-size="17">• location: GeoJSON Point [lng, lat]</text>
            <text x="25" y="155" fill="#CBD5E1" font-size="17">• category: Plumbing/Electrical/AC</text>
            <text x="25" y="190" fill="#CBD5E1" font-size="17">• isOnline: Boolean</text>
            <text x="25" y="225" fill="#CBD5E1" font-size="17">• rating: Number (Bayesian avg)</text>
            <text x="25" y="260" fill="#CBD5E1" font-size="17">• kycVerified: Boolean (Aadhaar)</text>
            <rect x="25" y="295" width="850" height="50" rx="8" fill="rgba(16, 185, 129, 0.15)"/>
            <text x="40" y="327" fill="#10B981" font-size="15" font-weight="700">workers.index({ location: '2dsphere' })</text>
          </g>

          <!-- Booking Model -->
          <g transform="translate(1860, 0)">
            <rect width="900" height="370" rx="14" fill="rgba(8, 15, 35, 0.7)" stroke="#1E293B" stroke-width="1.5"/>
            <text x="25" y="40" fill="#38BDF8" font-size="22" font-weight="800">Booking Model</text>
            <text x="25" y="70" fill="#64748B" font-size="16" font-weight="700">COLLECTION: bookings</text>
            <line x1="25" y1="85" x2="875" y2="85" stroke="#1E293B" stroke-width="1"/>
            <text x="25" y="120" fill="#CBD5E1" font-size="17">• bookingId: String ('WX-XXXXX')</text>
            <text x="25" y="155" fill="#CBD5E1" font-size="17">• location: 2dsphere GeoJSON Point</text>
            <text x="25" y="190" fill="#CBD5E1" font-size="17">• status: Finite State Machine (FSM)</text>
            <text x="25" y="225" fill="#CBD5E1" font-size="17">• otp: String (Anti-scam 4-digit)</text>
            <text x="25" y="260" fill="#CBD5E1" font-size="17">• customerSignature: Base64 JSON</text>
            <rect x="25" y="295" width="850" height="50" rx="8" fill="rgba(56, 189, 248, 0.15)"/>
            <text x="40" y="327" fill="#38BDF8" font-size="15" font-weight="700">Proof: beforePhotoUrl &amp; afterPhotoUrl</text>
          </g>

          <!-- Complaint Model -->
          <g transform="translate(2790, 0)">
            <rect width="900" height="370" rx="14" fill="rgba(8, 15, 35, 0.7)" stroke="#1E293B" stroke-width="1.5"/>
            <text x="25" y="40" fill="#A855F7" font-size="22" font-weight="800">Complaint Model</text>
            <text x="25" y="70" fill="#64748B" font-size="16" font-weight="700">5-DAY FREE WARRANTY</text>
            <line x1="25" y1="85" x2="875" y2="85" stroke="#1E293B" stroke-width="1"/>
            <text x="25" y="120" fill="#CBD5E1" font-size="17">• complaintId: ('CMP-XXXXXX')</text>
            <text x="25" y="155" fill="#CBD5E1" font-size="17">• originalBookingId: Ref Booking</text>
            <text x="25" y="190" fill="#CBD5E1" font-size="17">• warrantyStatus: ACTIVE / EXPIRED</text>
            <text x="25" y="225" fill="#CBD5E1" font-size="17">• reworkCost: 0 (Municipal SLA)</text>
            <text x="25" y="260" fill="#CBD5E1" font-size="17">• reAssignedWorkerId: Ref Worker</text>
            <rect x="25" y="295" width="850" height="50" rx="8" fill="rgba(168, 85, 247, 0.15)"/>
            <text x="40" y="327" fill="#A855F7" font-size="15" font-weight="700">SLA: Free re-service guarantee within 5 days</text>
          </g>

          <!-- Otp Model -->
          <g transform="translate(3720, 0)">
            <rect width="860" height="370" rx="14" fill="rgba(8, 15, 35, 0.7)" stroke="#F59E0B" stroke-width="2"/>
            <text x="25" y="40" fill="#F59E0B" font-size="22" font-weight="800">OTP Model</text>
            <text x="25" y="70" fill="#F59E0B" font-size="16" font-weight="700">TTL INDEX: Auto-Purge</text>
            <line x1="25" y1="85" x2="835" y2="85" stroke="#1E293B" stroke-width="1"/>
            <text x="25" y="120" fill="#CBD5E1" font-size="17">• phone: String</text>
            <text x="25" y="155" fill="#CBD5E1" font-size="17">• otpHash: SHA-256 Digest</text>
            <text x="25" y="190" fill="#CBD5E1" font-size="17">• attempts: Number (Max 5)</text>
            <text x="25" y="225" fill="#CBD5E1" font-size="17">• expiresAt: Date (300s TTL)</text>
            <text x="25" y="260" fill="#CBD5E1" font-size="17">• cooldownUntil: Date (30s)</text>
            <rect x="25" y="295" width="810" height="50" rx="8" fill="rgba(245, 158, 11, 0.15)"/>
            <text x="40" y="327" fill="#F59E0B" font-size="15" font-weight="700">otps.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })</text>
          </g>
        </g>
      </g>
    </g>

    <!-- Right Box: Financial Escrow & Third-Party APIs -->
    <g transform="translate(4780, 80)">
      <rect width="2460" height="500" rx="20" fill="url(#cardGrad)" stroke="#233876" stroke-width="3"/>
      <rect width="2460" height="8" rx="4" fill="#F59E0B"/>
      <g transform="translate(40, 45)">
        <text x="0" y="0" font-size="36">💳</text>
        <text x="55" y="-4" fill="#FFFFFF" font-size="30" font-weight="800">Razorpay Escrow &amp; Third-Party Services</text>
        <line x1="0" y1="20" x2="2380" y2="20" stroke="#1E293B" stroke-width="2"/>

        <g transform="translate(0, 45)">
          <text x="0" y="0" fill="#F59E0B" font-size="22" font-weight="700">Cryptographic Escrow Lifecycle &amp; UPI Settlement</text>

          <rect x="0" y="20" width="2380" height="150" rx="14" fill="rgba(8, 15, 35, 0.7)" stroke="#1E293B" stroke-width="1.5"/>
          <text x="25" y="55" fill="#FFFFFF" font-size="19" font-weight="700">TWO-PHASE ESCROW STATE FLOW:</text>
          <text x="25" y="90" fill="#94A3B8" font-size="18">• Phase 1: POST /api/create-order generates Razorpay order; funds held in ESCROW_LOCKED.</text>
          <text x="25" y="120" fill="#94A3B8" font-size="18">• Verification: HMAC-SHA256 signature verification prevents spoofing: crypto.createHmac('sha256').</text>
          <text x="25" y="150" fill="#94A3B8" font-size="18">• Phase 2: Citizen inspects work &amp; signs; system unlocks escrow &amp; transfers payout to worker UPI.</text>

          <rect x="0" y="185" width="2380" height="185" rx="14" fill="rgba(10, 20, 45, 0.85)" stroke="#334155" stroke-width="1.5"/>
          <text x="25" y="45" fill="#38BDF8" font-size="19" font-weight="700">EXTERNAL API DEPENDENCIES:</text>
          <text x="25" y="80" fill="#CBD5E1" font-size="18">• Google Maps Platform: Geocoding &amp; JavaScript Map SDK (Fallback: Leaflet/OSM).</text>
          <text x="25" y="115" fill="#CBD5E1" font-size="18">• Razorpay Web Checkout: UPI (GPay, PhonePe, Paytm), Debit/Credit Cards, NetBanking.</text>
          <text x="25" y="150" fill="#CBD5E1" font-size="18">• SMS Gateway: Twilio REST API / Fast2SMS / MSG91 carrier transport.</text>
        </g>
      </g>
    </g>
  </g>

  <!-- =============================================================== -->
  <!-- BOTTOM BAR: NON-FUNCTIONAL REQUIREMENTS & QUALITY ATTRIBUTES     -->
  <!-- =============================================================== -->
  <g transform="translate(200, 3840)">
    <rect width="7280" height="300" rx="20" fill="url(#cardGrad)" stroke="#233876" stroke-width="3"/>
    <rect width="7280" height="8" rx="4" fill="url(#flowLineGrad)"/>

    <g transform="translate(50, 45)">
      <text x="0" y="25" fill="#FFFFFF" font-size="28" font-weight="900" letter-spacing="1">SYSTEM QUALITY ATTRIBUTES &amp; NON-FUNCTIONAL REQUIREMENTS (NFR):</text>
      
      <g transform="translate(0, 60)">
        <!-- NFR 1 -->
        <g transform="translate(0, 0)">
          <text x="0" y="25" fill="#38BDF8" font-size="22" font-weight="800">⚡ HIGH AVAILABILITY &amp; FAULT TOLERANCE</text>
          <text x="0" y="60" fill="#94A3B8" font-size="19">Zero-downtime dual-engine mapping failover (Google Maps &rarr; Leaflet OSM). MongoDB in-memory fallback handles connection disruptions.</text>
        </g>

        <!-- NFR 2 -->
        <g transform="translate(2450, 0)">
          <text x="0" y="25" fill="#10B981" font-size="22" font-weight="800">🔒 ZERO-TRUST SECURITY &amp; ANTI-SCAM</text>
          <text x="0" y="60" fill="#94A3B8" font-size="19">Irreversible bcrypt salted hashes, stateless JWT authorization, 4-digit encrypted doorstep OTP physical handshake &amp; digital signatures.</text>
        </g>

        <!-- NFR 3 -->
        <g transform="translate(4900, 0)">
          <text x="0" y="25" fill="#F59E0B" font-size="22" font-weight="800">📈 HORIZONTAL CONCURRENCY &amp; LATENCY</text>
          <text x="0" y="60" fill="#94A3B8" font-size="19">Asynchronous event loops handle thousands of concurrent citizens; Socket.io isolated booking rooms deliver sub-50ms live telemetry updates.</text>
        </g>
      </g>

      <line x1="0" y1="180" x2="7180" y2="180" stroke="#1E293B" stroke-width="1.5"/>
      <text x="0" y="215" fill="#64748B" font-size="20" font-weight="600">CONFIDENTIAL &amp; PROPRIETARY • GECON WEFIX MUNICIPAL WORKFLOW PLATFORM • SYSTEM DESIGN ARCHITECTURE</text>
      <text x="7180" y="215" fill="#10B981" font-size="20" font-weight="800" text-anchor="end">NATIVE 8K ULTRA-HD (7680 × 4320 px) • 16:9 PRESENTATION SLIDE</text>
    </g>
  </g>
</svg>
`;

fs.writeFileSync('C:/Users/ADMIN/Downloads/nexus-wefix-workflow/nexus_wefix_system_design_8k.svg', svg, 'utf8');
console.log('Successfully written nexus_wefix_system_design_8k.svg at 7680x4320 resolution!');
