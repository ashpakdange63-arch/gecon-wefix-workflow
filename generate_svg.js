const fs = require('fs');

const width = 7680;
const height = 4320;
const cardBorder = '#233876';
const cardBg = 'rgba(18, 30, 60, 0.85)';

// Escape XML
function esc(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const steps = [
  // ROW 1: Citizen Intake & Geo-Booking
  {
    num: "01",
    title: "Citizen Register & Auth",
    role: "Citizen / Customer",
    roleColor: "#38BDF8", // Cyan
    roleBg: "rgba(56, 189, 248, 0.15)",
    icon: "👤",
    summary: "Mobile phone OTP multi-factor authentication with 30s cooldown and JWT HMAC-SHA256 session token issuance.",
    details: [
      "Pluggable carrier SMS gateway (Twilio / MSG91)",
      "Secure password hashing via bcrypt (10 rounds)",
      "Saved multiple address profiles with GPS pins"
    ],
    tech: "JWT • bcryptjs • SMS Gateway"
  },
  {
    num: "02",
    title: "Service Category Taxonomy",
    role: "Citizen / Customer",
    roleColor: "#38BDF8",
    roleBg: "rgba(56, 189, 248, 0.15)",
    icon: "🛠️",
    summary: "Browse municipal rate cards across Plumbing, Electrical, HVAC, Carpentry, and Masonry repair categories.",
    details: [
      "Transparent standard pricing matrix & warranty tags",
      "Dynamic cost estimation engine with parts options",
      "24/7 NLP AI helpdesk chatbot for incident triage"
    ],
    tech: "NLP Triage • Dynamic Rate Cards"
  },
  {
    num: "03",
    title: "Doorstep Geo-Booking",
    role: "Citizen / Customer",
    roleColor: "#38BDF8",
    roleBg: "rgba(56, 189, 248, 0.15)",
    icon: "📍",
    summary: "HTML5 Geolocation API pins exact customer coordinates; booking ticket #WX-XXXXX is generated in MongoDB.",
    details: [
      "Google Maps JavaScript API + Leaflet.js fallback",
      "Preferred arrival time window selection",
      "Generates encrypted 4-digit anti-scam doorstep OTP"
    ],
    tech: "HTML5 Geo • Leaflet • Google Maps"
  },
  {
    num: "04",
    title: "AI Geo-Spatial Matching",
    role: "AI Core & Backend",
    roleColor: "#10B981", // Emerald
    roleBg: "rgba(16, 185, 129, 0.15)",
    icon: "🧠",
    summary: "Haversine geodesic formula ranks candidates by 4 factors: Proximity, Skill Certification, Online Status, and Trust Rating.",
    details: [
      "Haversine formula: d = 2R · atan2(√a, √(1-a))",
      "MongoDB 2dsphere spatial index for sub-millisecond query",
      "Automated fallback radius expansion if workers busy"
    ],
    tech: "Haversine AI • 2dsphere • Node.js"
  },

  // ROW 2: Dispatch, Supervisor & Alerting
  {
    num: "05",
    title: "Admin Review & SLA Lock",
    role: "Municipal Admin",
    roleColor: "#F59E0B", // Amber
    roleBg: "rgba(245, 158, 11, 0.15)",
    icon: "🏛️",
    summary: "Municipal supervisor dashboard validates SLA urgency, emergency tickets, and locks optimal technician dispatch.",
    details: [
      "Real-time citizen incident triage alert stream",
      "Manual override for emergency public works tickets",
      "SLA breach counter with automated escalation"
    ],
    tech: "Admin Console • SLA Monitor"
  },
  {
    num: "06",
    title: "Real-Time Push Broadcast",
    role: "Platform Core",
    roleColor: "#10B981",
    roleBg: "rgba(16, 185, 129, 0.15)",
    icon: "⚡",
    summary: "Socket.io emits targeted WebSocket dispatch event, triggers client synthetic audio chime, and dispatches carrier SMS.",
    details: [
      "WebSocket isolated room: room:booking:WX-XXXXX",
      "Web Audio API synthesized alerting tone",
      "Instant SMS dispatch notification to worker mobile"
    ],
    tech: "Socket.io 4.8 • Web Audio API"
  },
  {
    num: "07",
    title: "Worker Job Offer Handshake",
    role: "Field Technician",
    roleColor: "#A855F7", // Purple
    roleBg: "rgba(168, 85, 247, 0.15)",
    icon: "📱",
    summary: "Technician mobile handheld PWA presents full-screen modal showing citizen address, distance, payout, and countdown timer.",
    details: [
      "Strict 60-second synchronized acceptance timer",
      "Estimated earnings and estimated travel time preview",
      "Audio alert looping until worker acknowledgment"
    ],
    tech: "Mobile PWA • CountDown Engine"
  },
  {
    num: "08",
    title: "Acceptance / Auto-Reroute",
    role: "Worker & Engine",
    roleColor: "#A855F7",
    roleBg: "rgba(168, 85, 247, 0.15)",
    icon: "🔄",
    summary: "Accept locks worker assignment in MongoDB; Reject/Timeout triggers auto-reroute to the next highest-ranked candidate.",
    details: [
      "Atomic MongoDB transaction avoids race conditions",
      "Instant customer tracking screen activation",
      "Auto-escalation to backup zone pool upon reject"
    ],
    tech: "Atomic Mongoose • Auto-Reroute"
  },

  // ROW 3: Telemetry, Navigation & Doorstep Proof
  {
    num: "09",
    title: "Live GPS Scooter Telemetry",
    role: "Field Technician",
    roleColor: "#A855F7",
    roleBg: "rgba(168, 85, 247, 0.15)",
    icon: "🛵",
    summary: "Worker scooter streams 1Hz GPS telemetry (lat, lng, speed, heading) broadcasted directly onto the citizen's live radar map.",
    details: [
      "worker:update_location -> customer:technician_moved",
      "Smooth marker interpolation & vehicle heading rotation",
      "Real-time dynamic traffic-adjusted ETA updates"
    ],
    tech: "GPS Telemetry • WebSocket 1Hz"
  },
  {
    num: "10",
    title: "Milestone State Machine",
    role: "Field Technician",
    roleColor: "#A855F7",
    roleBg: "rgba(168, 85, 247, 0.15)",
    icon: "📊",
    summary: "Work order transitions strictly through 4 verified milestones: IN_TRANSIT -> ARRIVED -> WORK_IN_PROGRESS -> COMPLETED.",
    details: [
      "Synchronized two-way state broadcast to citizen & admin",
      "Geo-fence arrival verification at doorstep threshold",
      "Timestamped milestone logs in MongoDB audit trail"
    ],
    tech: "Finite State Machine • Audit Trail"
  },
  {
    num: "11",
    title: "Doorstep OTP & Photo Proof",
    role: "Citizen & Worker",
    roleColor: "#EC4899", // Pink
    roleBg: "rgba(236, 72, 153, 0.15)",
    icon: "🔒",
    summary: "Anti-scam verification: Worker must enter citizen's 4-digit OTP to unlock job, and upload before/after photos via Multer.",
    details: [
      "Doorstep 4-digit cryptographic OTP handshake",
      "Multer secure disk upload with 10MB ceiling & MIME checks",
      "Client HTML5 Canvas compression before upload"
    ],
    tech: "Anti-Scam OTP • Multer • Canvas"
  },
  {
    num: "12",
    title: "Touchscreen Digital Signature",
    role: "Citizen / Customer",
    roleColor: "#38BDF8",
    roleBg: "rgba(56, 189, 248, 0.15)",
    icon: "✍️",
    summary: "Citizen inspects completed work and signs on HTML5 Canvas pad; base64 signature is bound to the immutable work order.",
    details: [
      "Smooth pressure-sensitive HTML5 Canvas signature pad",
      "Base64 JSON serialization stored with work order",
      "Irreversible customer job completion confirmation"
    ],
    tech: "HTML5 Canvas • Base64 Digital Sig"
  },

  // ROW 4: Payment, Feedback, Archival & Municipal BI
  {
    num: "13",
    title: "Razorpay Escrow Settlement",
    role: "Platform Core",
    roleColor: "#10B981",
    roleBg: "rgba(16, 185, 129, 0.15)",
    icon: "💳",
    summary: "Citizen payment held in ESCROW_LOCKED status is unlocked upon signature; automated UPI payout settles to worker wallet.",
    details: [
      "Razorpay Checkout SDK supporting UPI, QR, Cards",
      "HMAC-SHA256 signature verification prevents spoofing",
      "Instant worker payout release to verified VPA/UPI"
    ],
    tech: "Razorpay SDK • HMAC-SHA256 • UPI"
  },
  {
    num: "14",
    title: "5-Star Rating & AI Feedback",
    role: "Citizen / Customer",
    roleColor: "#38BDF8",
    roleBg: "rgba(56, 189, 248, 0.15)",
    icon: "⭐",
    summary: "Citizen submits 1-5 star review and feedback; score recalculates worker reputation and feeds directly into AI dispatch ranking.",
    details: [
      "Dynamic Bayesian average recalculation in MongoDB",
      "5-Day free warranty guarantee activated (#CMP-XXXXX)",
      "Negative feedback flags automatic supervisor review"
    ],
    tech: "Bayesian AI Feedback • 5-Day Warranty"
  },
  {
    num: "15",
    title: "Immutable DB Audit Logging",
    role: "Platform Core",
    roleColor: "#10B981",
    roleBg: "rgba(16, 185, 129, 0.15)",
    icon: "🗄️",
    summary: "All telemetry, timestamps, signatures, photo URLs, and payment IDs are committed to MongoDB immutable collections.",
    details: [
      "Mongoose schema validation with strict data contracts",
      "Automated TTL indexes for expired OTP purge (0s TTL)",
      "Municipal compliance record readiness & legal audit"
    ],
    tech: "MongoDB Atlas • Mongoose 9.10 • TTL"
  },
  {
    num: "16",
    title: "Municipal BI Heatmaps & PDF",
    role: "Municipal Admin",
    roleColor: "#F59E0B",
    roleBg: "rgba(245, 158, 11, 0.15)",
    icon: "📈",
    summary: "Supervisor generates municipal demand density heatmaps, technician SLA compliance matrices, and exports official PDF reports.",
    details: [
      "Spatial demand heatmaps across city municipal wards",
      "SLA compliance, average turnaround, and worker ranking",
      "jsPDF & AutoTable client-side executive PDF generation"
    ],
    tech: "BI Analytics • jsPDF • Ward Heatmaps"
  }
];

// Tech stack blocks
const techStacks = [
  {
    title: "FRONTEND CLIENT ARCHITECTURE",
    color: "#38BDF8",
    items: [
      "Single-Page Application (SPA) with Vanilla JS (ES6+)",
      "Tailwind CSS v3 + FontAwesome 6.4.0 + Google Plus Jakarta Sans",
      "Dual-Engine Geospatial: Google Maps Platform + Leaflet.js fallback",
      "HTML5 Canvas API for touch signatures & photo pre-compression",
      "Web Audio API for real-time synthesized dispatch alert chimes",
      "Client-Side PDF Generation: jsPDF v2.5.1 + jsPDF-AutoTable"
    ]
  },
  {
    title: "BACKEND & EVENT-DRIVEN ENGINE",
    color: "#10B981",
    items: [
      "Node.js (v20+) asynchronous non-blocking event-loop runtime",
      "Express.js (v5.2.1) MVC architecture & modular API routing",
      "Socket.io (v4.8.4) low-latency WebSocket bidirectional telemetry",
      "Multer disk storage engine with MIME whitelisting & 10MB limit",
      "Carrier SMS multi-factor OTP integration (Twilio / Fast2SMS / MSG91)",
      "Zero-config Cloudflare HTTPS Tunnel for mobile live field testing"
    ]
  },
  {
    title: "AI, MACHINE LEARNING & OCR",
    color: "#A855F7",
    items: [
      "Geo-AI Haversine geodesic distance matching algorithm (R=6371km)",
      "4-Factor Candidate Ranking: Proximity, Skill, Status, Rating",
      "Tesseract.js (v5 WASM) client-side OCR for Aadhaar KYC parsing",
      "Automated 12-digit UIDAI regex token verification engine",
      "Rule-based Natural Language Processing (NLP) helpdesk triage chatbot",
      "Automated priority ticket escalation (NX-HD-XXXXX) for emergency risks"
    ]
  },
  {
    title: "DATABASE & DATA INTEGRITY",
    color: "#F59E0B",
    items: [
      "MongoDB document store with Mongoose ODM (v9.10.2)",
      "GeoJSON Point indexing with 2dsphere for geospatial query speed",
      "Automated MongoDB TTL Indexes (0s) for self-purging OTP security",
      "Atomic Mongoose document updates preventing dispatch race conditions",
      "Immutable work order audit logs preserving photo proof & signatures",
      "Complaints & 5-Day Free Warranty re-dispatch ticketing model"
    ]
  },
  {
    title: "SECURITY, AUTH & ESCROW PAYMENT",
    color: "#EC4899",
    items: [
      "One-way irreversible password hashing via bcryptjs (10 salt rounds)",
      "Stateless JSON Web Tokens (JWT) with HMAC-SHA256 signature",
      "Role-Based Access Control (RBAC) middleware: citizen / worker / admin",
      "4-Digit Doorstep Anti-Scam OTP verified prior to work commencement",
      "Razorpay Checkout SDK with HMAC-SHA256 webhook signature verification",
      "Escrow fund holding (ESCROW_LOCKED) until customer digital sign-off"
    ]
  }
];

let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="background-color: #070D1E; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <defs>
    <!-- Background Gradients -->
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#060C1B"/>
      <stop offset="50%" stop-color="#0A1329"/>
      <stop offset="100%" stop-color="#060B18"/>
    </linearGradient>

    <linearGradient id="headerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="rgba(16, 185, 129, 0.25)"/>
      <stop offset="50%" stop-color="rgba(6, 182, 212, 0.20)"/>
      <stop offset="100%" stop-color="rgba(59, 130, 246, 0.15)"/>
    </linearGradient>

    <linearGradient id="cardGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(21, 35, 71, 0.95)"/>
      <stop offset="100%" stop-color="rgba(13, 23, 48, 0.95)"/>
    </linearGradient>

    <linearGradient id="flowLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#10B981"/>
      <stop offset="50%" stop-color="#06B6D4"/>
      <stop offset="100%" stop-color="#3B82F6"/>
    </linearGradient>

    <!-- Filters -->
    <filter id="glowGreen" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="16" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>

    <filter id="glowCyan" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="16" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>

    <filter id="cardShadow" x="-10%" y="-10%" width="120%" height="125%">
      <feDropShadow dx="0" dy="16" stdDeviation="24" flood-color="#000000" flood-opacity="0.6"/>
    </filter>

    <!-- Marker Arrow -->
    <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#06B6D4" />
    </marker>
    <marker id="arrowGreen" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#10B981" />
    </marker>
  </defs>

  <!-- BACKGROUND -->
  <rect width="${width}" height="${height}" fill="url(#bgGrad)"/>

  <!-- Subtle Cyber Tech Grid Pattern -->
  <g opacity="0.08" stroke="#38BDF8" stroke-width="2">
`;

// Add subtle grid lines
for (let x = 0; x < width; x += 160) {
  svg += `    <line x1="${x}" y1="0" x2="${x}" y2="${height}"/>\n`;
}
for (let y = 0; y < height; y += 160) {
  svg += `    <line x1="0" y1="${y}" x2="${width}" y2="${y}"/>\n`;
}

svg += `  </g>

  <!-- Ambient Glow Orbs -->
  <circle cx="900" cy="800" r="600" fill="#10B981" opacity="0.06" filter="url(#glowGreen)"/>
  <circle cx="6800" cy="1800" r="700" fill="#06B6D4" opacity="0.05" filter="url(#glowCyan)"/>
  <circle cx="3840" cy="2400" r="900" fill="#3B82F6" opacity="0.04" filter="url(#glowCyan)"/>

  <!-- ========================================== -->
  <!-- HEADER BANNER (Top)                         -->
  <!-- ========================================== -->
  <g transform="translate(200, 140)">
    <!-- Header Background Box -->
    <rect width="7280" height="420" rx="28" fill="url(#cardGrad)" stroke="#233876" stroke-width="4" filter="url(#cardShadow)"/>
    <rect width="7280" height="12" rx="6" fill="url(#flowLineGrad)"/>

    <!-- Left Brand Badges -->
    <g transform="translate(60, 50)">
      <!-- Badges row -->
      <rect x="0" y="0" width="280" height="48" rx="12" fill="rgba(16, 185, 129, 0.2)" stroke="#10B981" stroke-width="2"/>
      <text x="140" y="32" fill="#10B981" font-size="22" font-weight="800" letter-spacing="2" text-anchor="middle">MUNICIPAL GRADE</text>

      <rect x="300" y="0" width="340" height="48" rx="12" fill="rgba(6, 182, 212, 0.2)" stroke="#06B6D4" stroke-width="2"/>
      <text x="470" y="32" fill="#06B6D4" font-size="22" font-weight="800" letter-spacing="2" text-anchor="middle">8K PRESENTATION SLIDE</text>

      <rect x="660" y="0" width="360" height="48" rx="12" fill="rgba(168, 85, 247, 0.2)" stroke="#A855F7" stroke-width="2"/>
      <text x="840" y="32" fill="#A855F7" font-size="22" font-weight="800" letter-spacing="2" text-anchor="middle">16-STEP END-TO-END FLOW</text>

      <!-- Main Titles -->
      <text x="0" y="140" fill="#FFFFFF" font-size="68" font-weight="900" letter-spacing="-1">
        GECON / NEXUS WeFix <tspan fill="#10B981">|</tspan> <tspan fill="#38BDF8">COMPLETE SYSTEM WORKFLOW ARCHITECTURE</tspan>
      </text>
      <text x="0" y="210" fill="#94A3B8" font-size="34" font-weight="500">
        Intelligent Municipal Field Technician Service Dispatch, Real-Time GPS Telemetry, Haversine Geo-AI &amp; Escrow Settlement Platform
      </text>

      <!-- System Key Metrics Pills -->
      <g transform="translate(0, 260)">
        <text x="0" y="45" fill="#64748B" font-size="24" font-weight="700" letter-spacing="1">SYSTEM CORE:</text>
        <text x="180" y="45" fill="#F1F5F9" font-size="26" font-weight="600">Single Page App (SPA)</text>
        <circle cx="490" cy="38" r="5" fill="#10B981"/>
        <text x="515" y="45" fill="#F1F5F9" font-size="26" font-weight="600">Socket.io 4.8 WebSockets</text>
        <circle cx="880" cy="38" r="5" fill="#10B981"/>
        <text x="905" y="45" fill="#F1F5F9" font-size="26" font-weight="600">MongoDB 2dsphere GeoJSON</text>
        <circle cx="1310" cy="38" r="5" fill="#10B981"/>
        <text x="1335" y="45" fill="#F1F5F9" font-size="26" font-weight="600">Razorpay Escrow &amp; UPI</text>
        <circle cx="1685" cy="38" r="5" fill="#10B981"/>
        <text x="1710" y="45" fill="#F1F5F9" font-size="26" font-weight="600">5-Day Free Warranty SLA</text>
      </g>
    </g>

    <!-- Right Header KPI Stat Cards -->
    <g transform="translate(4800, 60)">
      <!-- KPI 1 -->
      <rect x="0" y="0" width="560" height="300" rx="20" fill="rgba(10, 20, 45, 0.85)" stroke="#1E293B" stroke-width="3"/>
      <text x="40" y="70" fill="#10B981" font-size="64" font-weight="900">&lt; 60s</text>
      <text x="40" y="125" fill="#F1F5F9" font-size="26" font-weight="800">DISPATCH TIMEOUT SLA</text>
      <text x="40" y="175" fill="#94A3B8" font-size="20" font-weight="500">Auto-reroutes candidate if worker acceptance timer expires.</text>

      <!-- KPI 2 -->
      <rect x="600" y="0" width="560" height="300" rx="20" fill="rgba(10, 20, 45, 0.85)" stroke="#1E293B" stroke-width="3"/>
      <text x="640" y="70" fill="#38BDF8" font-size="64" font-weight="900">1 Hz</text>
      <text x="640" y="125" fill="#F1F5F9" font-size="26" font-weight="800">LIVE GPS RADAR TELEMETRY</text>
      <text x="640" y="175" fill="#94A3B8" font-size="20" font-weight="500">Continuous heading and coordinate updates via WebSocket room.</text>

      <!-- KPI 3 -->
      <rect x="1200" y="0" width="560" height="300" rx="20" fill="rgba(10, 20, 45, 0.85)" stroke="#1E293B" stroke-width="3"/>
      <text x="1240" y="70" fill="#F59E0B" font-size="64" font-weight="900">100%</text>
      <text x="1240" y="125" fill="#F1F5F9" font-size="26" font-weight="800">ESCROW FRAUD PROTECTION</text>
      <text x="1240" y="175" fill="#94A3B8" font-size="20" font-weight="500">Funds locked until doorstep OTP + digital customer signature.</text>
    </g>
  </g>

  <!-- ========================================== -->
  <!-- 16-STEP COMPLETE WORKFLOW GRID (4x4)        -->
  <!-- ========================================== -->
  <g transform="translate(200, 620)">
`;

// Calculate 4x4 grid positions
const gridCols = 4;
const gridRows = 4;
const cardWidth = 1750;
const cardHeight = 630;
const gapX = 90;
const gapY = 65;

for (let i = 0; i < steps.length; i++) {
  const col = i % gridCols;
  const row = Math.floor(i / gridCols);
  const x = col * (cardWidth + gapX);
  const y = row * (cardHeight + gapY);
  const step = steps[i];

  svg += `
    <!-- STEP CARD ${step.num}: ${esc(step.title)} -->
    <g transform="translate(${x}, ${y})">
      <!-- Card background -->
      <rect width="${cardWidth}" height="${cardHeight}" rx="24" fill="url(#cardGrad)" stroke="${cardBorder}" stroke-width="3" filter="url(#cardShadow)"/>
      
      <!-- Top Color Accent Bar based on Role -->
      <rect width="${cardWidth}" height="10" rx="5" fill="${step.roleColor}"/>

      <!-- Header Row: Step Number & Title -->
      <g transform="translate(45, 55)">
        <!-- Step Number Badge -->
        <rect x="0" y="0" width="90" height="70" rx="16" fill="${step.roleBg}" stroke="${step.roleColor}" stroke-width="2.5"/>
        <text x="45" y="48" fill="${step.roleColor}" font-size="38" font-weight="900" text-anchor="middle">${step.num}</text>

        <!-- Icon -->
        <text x="125" y="52" font-size="44">${step.icon}</text>

        <!-- Step Title -->
        <text x="200" y="48" fill="#FFFFFF" font-size="36" font-weight="800">${esc(step.title)}</text>

        <!-- Role Badge -->
        <rect x="${cardWidth - 430}" y="6" width="340" height="52" rx="14" fill="${step.roleBg}" stroke="${step.roleColor}" stroke-width="2"/>
        <text x="${cardWidth - 260}" y="40" fill="${step.roleColor}" font-size="20" font-weight="800" text-anchor="middle">${esc(step.role)}</text>
      </g>

      <!-- Divider line -->
      <line x1="45" y1="150" x2="${cardWidth - 45}" y2="150" stroke="#1E293B" stroke-width="2"/>

      <!-- Summary Paragraph -->
      <g transform="translate(45, 195)">
        <text x="0" y="0" fill="#E2E8F0" font-size="26" font-weight="600" width="${cardWidth - 90}">
          ${esc(step.summary)}
        </text>
      </g>

      <!-- Key Implementation Bullet Points -->
      <g transform="translate(45, 275)">
        <rect x="0" y="0" width="${cardWidth - 90}" height="235" rx="16" fill="rgba(8, 15, 35, 0.6)" stroke="#1E293B" stroke-width="1.5"/>
`;

  step.details.forEach((detail, dIdx) => {
    const bulletY = 48 + dIdx * 60;
    svg += `        <circle cx="35" cy="${bulletY - 8}" r="6" fill="${step.roleColor}"/>\n`;
    svg += `        <text x="60" y="${bulletY}" fill="#94A3B8" font-size="23" font-weight="500">${esc(detail)}</text>\n`;
  });

  svg += `      </g>

      <!-- Bottom Tech Specs Tag Bar -->
      <g transform="translate(45, 545)">
        <rect x="0" y="0" width="${cardWidth - 90}" height="55" rx="12" fill="rgba(15, 23, 42, 0.9)" stroke="#334155" stroke-width="1.5"/>
        <text x="30" y="36" fill="#64748B" font-size="18" font-weight="800" letter-spacing="1">STACK MODULE:</text>
        <text x="210" y="36" fill="${step.roleColor}" font-size="21" font-weight="700">${esc(step.tech)}</text>
      </g>
    </g>
`;

  // Draw horizontal connecting arrows between cards in the same row
  if (col < gridCols - 1) {
    const arrowX = x + cardWidth + 10;
    const arrowY = y + cardHeight / 2;
    svg += `    <!-- Connecting Arrow to Next Card -->\n`;
    svg += `    <path d="M ${arrowX} ${arrowY} L ${arrowX + 65} ${arrowY}" stroke="#06B6D4" stroke-width="5" stroke-dasharray="8 6" marker-end="url(#arrow)"/>\n`;
  }
}

// Draw row-to-row curved flow connectors
for (let r = 0; r < gridRows - 1; r++) {
  const startX = 3 * (cardWidth + gapX) + cardWidth / 2;
  const startY = r * (cardHeight + gapY) + cardHeight;
  const endX = cardWidth / 2;
  const endY = (r + 1) * (cardHeight + gapY);
  const midY = (startY + endY) / 2;

  svg += `
    <!-- Row transition connector from Row ${r+1} to Row ${r+2} -->
    <path d="M ${startX} ${startY} C ${startX} ${midY + 40}, ${endX} ${midY - 40}, ${endX} ${endY}" fill="none" stroke="#10B981" stroke-width="6" stroke-dasharray="12 8" opacity="0.6" marker-end="url(#arrowGreen)"/>
  `;
}

svg += `  </g>

  <!-- ========================================== -->
  <!-- BOTTOM ARCHITECTURE & TECH SPECIFICATION   -->
  <!-- ========================================== -->
  <g transform="translate(200, 3440)">
    <!-- Container Box -->
    <rect width="7280" height="680" rx="28" fill="url(#cardGrad)" stroke="#233876" stroke-width="4" filter="url(#cardShadow)"/>
    <rect width="7280" height="12" rx="6" fill="url(#flowLineGrad)"/>

    <!-- Section Title -->
    <g transform="translate(60, 50)">
      <text x="0" y="35" fill="#FFFFFF" font-size="44" font-weight="900" letter-spacing="1">
        PLATFORM TECHNOLOGY STACK &amp; INFRASTRUCTURE SPECIFICATION
      </text>
      <text x="0" y="75" fill="#94A3B8" font-size="24" font-weight="500">
        Engineered for Sub-Second Municipal Dispatching, 1Hz Live Telemetry Sockets, and Cryptographic Escrow Guarantee
      </text>
    </g>

    <!-- 5 Technology Columns -->
    <g transform="translate(60, 150)">
`;

const stackColWidth = 1380;
const stackGap = 65;

techStacks.forEach((stack, sIdx) => {
  const sx = sIdx * (stackColWidth + stackGap);
  svg += `
      <!-- Tech Stack Column ${sIdx + 1}: ${esc(stack.title)} -->
      <g transform="translate(${sx}, 0)">
        <rect width="${stackColWidth}" height="480" rx="20" fill="rgba(10, 18, 38, 0.85)" stroke="#1E293B" stroke-width="2.5"/>
        <rect width="${stackColWidth}" height="8" rx="4" fill="${stack.color}"/>

        <!-- Title -->
        <text x="35" y="55" fill="${stack.color}" font-size="24" font-weight="900" letter-spacing="1">${esc(stack.title)}</text>
        <line x1="35" y1="80" x2="${stackColWidth - 35}" y2="80" stroke="#1E293B" stroke-width="1.5"/>

        <!-- Items -->
        <g transform="translate(35, 120)">
`;
  stack.items.forEach((item, itmIdx) => {
    const iy = itmIdx * 58;
    svg += `          <circle cx="10" cy="${iy - 6}" r="5" fill="${stack.color}"/>\n`;
    svg += `          <text x="30" y="${iy}" fill="#CBD5E1" font-size="21" font-weight="500">${esc(item)}</text>\n`;
  });
  svg += `        </g>
      </g>
`;
});

svg += `    </g>
  </g>

  <!-- ========================================== -->
  <!-- PRESENTATION FOOTER SLIDE BAR              -->
  <!-- ========================================== -->
  <g transform="translate(200, 4180)">
    <line x1="0" y1="0" x2="7280" y2="0" stroke="#1E293B" stroke-width="2"/>
    <text x="0" y="50" fill="#64748B" font-size="24" font-weight="600">
      CONFIDENTIAL &amp; PROPRIETARY • GECON WEFIX MUNICIPAL WORKFLOW DISPATCH PORTAL • 16:9 EXECUTIVE PRESENTATION SLIDE
    </text>
    <text x="7280" y="50" fill="#10B981" font-size="24" font-weight="800" text-anchor="end">
      NATIVE 8K ULTRA-HD (7680 × 4320 px) • OPTIMIZED FOR POWERPOINT
    </text>
  </g>
</svg>
`;

fs.writeFileSync('C:/Users/ADMIN/Downloads/nexus-wefix-workflow/nexus_wefix_workflow_complete_8k.svg', svg, 'utf8');
console.log('Successfully written nexus_wefix_workflow_complete_8k.svg at 7680x4320 resolution!');
