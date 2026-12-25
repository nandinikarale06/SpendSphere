const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const DIAGRAMS_DIR = path.join(__dirname, 'diagrams');

// 1. System Architecture Diagram (React Frontend, CloudFront/S3, API Gateway, Lambda, DynamoDB, Cognito, SNS/SES, KMS, CloudWatch vs Local Mode)
const svgArchitecture = `
<svg width="1000" height="620" viewBox="0 0 1000 620" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#070B18"/>
      <stop offset="100%" stopColor="#0B1330"/>
    </linearGradient>
    <linearGradient id="violetCyan" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#7C5CFF"/>
      <stop offset="100%" stopColor="#22D3EE"/>
    </linearGradient>
    <filter id="glowViolet" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="0" stdDeviation="6" flood-color="#7C5CFF" flood-opacity="0.4"/>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="1000" height="620" rx="16" fill="url(#bgGrad)" stroke="#1A274E" stroke-width="2"/>

  <!-- Title -->
  <text x="50" y="48" fill="#F1F5F9" font-family="'Space Grotesk', sans-serif" font-size="22" font-weight="bold">SpendSphere — Dual-Engine Hybrid System Architecture</text>
  <text x="50" y="74" fill="#94A3B8" font-family="Inter, sans-serif" font-size="13">Seamless switching between Client-Side Offline Engine (Local Mode) and Cloud-Native Serverless Backend (AWS Mode)</text>

  <!-- Client-Side Block (Left) -->
  <rect x="40" y="105" width="280" height="480" rx="14" fill="#101B36" stroke="#7C5CFF" stroke-width="1.8" filter="url(#glowViolet)"/>
  <rect x="55" y="120" width="250" height="36" rx="8" fill="#1A274E"/>
  <text x="180" y="143" fill="#22D3EE" font-family="'Space Grotesk', sans-serif" font-size="14" font-weight="bold" text-anchor="middle">CLIENT TIER (React 19 + Vite)</text>

  <!-- Single Page App Components -->
  <rect x="55" y="170" width="250" height="70" rx="8" fill="#142145" stroke="#22D3EE" stroke-width="1"/>
  <text x="70" y="193" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="12" font-weight="600">Frontend Presentation</text>
  <text x="70" y="212" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">Budget Orb SVG · Recharts Analytics</text>
  <text x="70" y="228" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">Tailwind CSS · Midnight Aurora Theme</text>

  <rect x="55" y="255" width="250" height="65" rx="8" fill="#142145" stroke="#7C5CFF" stroke-width="1"/>
  <text x="70" y="278" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="12" font-weight="600">Zustand Central Store</text>
  <text x="70" y="297" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">useAppStore (Expenses, Budgets, Bills,</text>
  <text x="70" y="311" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">Alerts, Goals, Wishlist, Theme, User)</text>

  <rect x="55" y="335" width="250" height="55" rx="8" fill="#142145" stroke="#F472B6" stroke-width="1"/>
  <text x="70" y="358" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="12" font-weight="600">Financial Calculation Engine</text>
  <text x="70" y="377" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">Safe-to-Spend · Forecast · Health Score</text>

  <!-- Data Service Layer -->
  <rect x="55" y="405" width="250" height="160" rx="8" fill="#162A54" stroke="#34D399" stroke-width="1.2"/>
  <text x="180" y="428" fill="#34D399" font-family="'Space Grotesk', sans-serif" font-size="12" font-weight="bold" text-anchor="middle">dataService.ts (Abstraction Adapter)</text>

  <rect x="68" y="442" width="224" height="50" rx="6" fill="#0B1330" stroke="#34D399" stroke-width="0.8"/>
  <text x="78" y="462" fill="#34D399" font-family="Inter, sans-serif" font-size="11" font-weight="bold">ACTIVE: LocalAdapter (localStorage)</text>
  <text x="78" y="478" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9.5">Pre-seeded 3-mo Indian financial mock ledger</text>

  <rect x="68" y="502" width="224" height="50" rx="6" fill="#0B1330" stroke="#7C5CFF" stroke-width="0.8"/>
  <text x="78" y="522" fill="#7C5CFF" font-family="Inter, sans-serif" font-size="11" font-weight="bold">READY: AwsAdapter (REST + JWT)</text>
  <text x="78" y="538" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9.5">Bearer Token · API Gateway HTTP Endpoints</text>

  <!-- Middle Gateway Connector -->
  <line x1="320" y1="467" x2="380" y2="467" stroke="#34D399" stroke-width="2" stroke-dasharray="4"/>
  <text x="350" y="458" fill="#34D399" font-family="Inter, sans-serif" font-size="9" text-anchor="middle">Offline</text>

  <line x1="320" y1="527" x2="420" y2="350" stroke="#7C5CFF" stroke-width="2" marker-end="url(#arrow)"/>
  <text x="375" y="400" fill="#7C5CFF" font-family="Inter, sans-serif" font-size="9" text-anchor="middle">HTTPS</text>

  <!-- AWS Cloud Infrastructure (Right) -->
  <rect x="420" y="105" width="540" height="480" rx="14" fill="#0D1636" stroke="#22D3EE" stroke-width="1.8"/>
  <rect x="435" y="120" width="510" height="36" rx="8" fill="#142145"/>
  <text x="690" y="143" fill="#22D3EE" font-family="'Space Grotesk', sans-serif" font-size="14" font-weight="bold" text-anchor="middle">AWS CLOUD SERVERLESS BACKEND (SAM Infrastructure)</text>

  <!-- AWS Services Box 1: Edge & Auth -->
  <rect x="435" y="170" width="240" height="95" rx="8" fill="#101B36" stroke="#FBBF24" stroke-width="1"/>
  <text x="450" y="192" fill="#FBBF24" font-family="'Space Grotesk', sans-serif" font-size="12" font-weight="bold">Edge Hosting & Authentication</text>
  <text x="450" y="212" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="11">Amazon CloudFront CDN + S3</text>
  <text x="450" y="228" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">HTTPS distribution with custom caching</text>
  <text x="450" y="248" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="11">Amazon Cognito User Pool</text>

  <!-- AWS Services Box 2: API Gateway -->
  <rect x="705" y="170" width="240" height="95" rx="8" fill="#101B36" stroke="#7C5CFF" stroke-width="1"/>
  <text x="720" y="192" fill="#7C5CFF" font-family="'Space Grotesk', sans-serif" font-size="12" font-weight="bold">API Gateway & Security</text>
  <text x="720" y="212" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="11">Amazon API Gateway (REST)</text>
  <text x="720" y="228" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">JWT Cognito Authorizer on every route</text>
  <text x="720" y="248" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">CORS restricted + Throttling protection</text>

  <!-- AWS Services Box 3: Lambda Functions -->
  <rect x="435" y="280" width="510" height="150" rx="8" fill="#101B36" stroke="#22D3EE" stroke-width="1"/>
  <text x="450" y="302" fill="#22D3EE" font-family="'Space Grotesk', sans-serif" font-size="12" font-weight="bold">Compute Layer: AWS Lambda Microservices (Node.js 20)</text>
  
  <g transform="translate(450, 315)">
    <rect x="0" y="0" width="150" height="32" rx="4" fill="#142145" stroke="#7C5CFF" stroke-width="0.8"/>
    <text x="75" y="20" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" text-anchor="middle">expensesHandler</text>

    <rect x="165" y="0" width="150" height="32" rx="4" fill="#142145" stroke="#7C5CFF" stroke-width="0.8"/>
    <text x="240" y="20" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" text-anchor="middle">budgetsHandler</text>

    <rect x="330" y="0" width="150" height="32" rx="4" fill="#142145" stroke="#7C5CFF" stroke-width="0.8"/>
    <text x="405" y="20" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" text-anchor="middle">billsHandler</text>

    <rect x="0" y="42" width="150" height="32" rx="4" fill="#142145" stroke="#7C5CFF" stroke-width="0.8"/>
    <text x="75" y="62" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" text-anchor="middle">alertsHandler</text>

    <rect x="165" y="42" width="150" height="32" rx="4" fill="#142145" stroke="#7C5CFF" stroke-width="0.8"/>
    <text x="240" y="62" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" text-anchor="middle">healthHandler</text>

    <rect x="330" y="42" width="150" height="32" rx="4" fill="#142145" stroke="#7C5CFF" stroke-width="0.8"/>
    <text x="405" y="62" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" text-anchor="middle">wishlistHandler</text>

    <rect x="0" y="84" width="232" height="24" rx="4" fill="#1A274E"/>
    <text x="116" y="100" fill="#FBBF24" font-family="Inter, sans-serif" font-size="10" text-anchor="middle">dailyChecker (EventBridge Cron)</text>

    <rect x="248" y="84" width="232" height="24" rx="4" fill="#1A274E"/>
    <text x="364" y="100" fill="#34D399" font-family="Inter, sans-serif" font-size="10" text-anchor="middle">settingsHandler &amp; OCR Stub</text>
  </g>

  <!-- AWS Services Box 4: Database & Messaging -->
  <rect x="435" y="445" width="240" height="125" rx="8" fill="#101B36" stroke="#34D399" stroke-width="1"/>
  <text x="450" y="468" fill="#34D399" font-family="'Space Grotesk', sans-serif" font-size="12" font-weight="bold">Database &amp; KMS Encryption</text>
  <text x="450" y="488" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="11">Amazon DynamoDB (NoSQL)</text>
  <text x="450" y="504" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">Single-Table Pattern (SpendSphereTable)</text>
  <text x="450" y="520" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">PK: USER#userId · SK: ENTITY#id</text>
  <text x="450" y="540" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="11">AWS KMS (Encryption at Rest)</text>
  <text x="450" y="556" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">Customer managed CMK keys</text>

  <rect x="705" y="445" width="240" height="125" rx="8" fill="#101B36" stroke="#F472B6" stroke-width="1"/>
  <text x="720" y="468" fill="#F472B6" font-family="'Space Grotesk', sans-serif" font-size="12" font-weight="bold">Notifications &amp; Observability</text>
  <text x="720" y="488" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="11">Amazon SNS &amp; Amazon SES</text>
  <text x="720" y="504" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">Push alerts on &gt;80% &amp; &gt;100% threshold</text>
  <text x="720" y="524" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="11">Amazon CloudWatch Logs</text>
  <text x="720" y="540" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">Execution metrics, alarms &amp; tracing</text>
</svg>
`;

// 2. Data Flow & Reactive State Diagram
const svgDataFlow = `
<svg width="1000" height="520" viewBox="0 0 1000 520" xmlns="http://www.w3.org/2000/svg">
  <rect width="1000" height="520" rx="16" fill="#070B18" stroke="#1A274E" stroke-width="2"/>
  <text x="50" y="45" fill="#F1F5F9" font-family="'Space Grotesk', sans-serif" font-size="20" font-weight="bold">Reactive Data Flow: Adding an Expense</text>
  <text x="50" y="70" fill="#94A3B8" font-family="Inter, sans-serif" font-size="12">How a single transaction propagates instantly across all mathematical engines and visual indicators</text>

  <!-- Step 1: Input -->
  <rect x="50" y="110" width="180" height="130" rx="10" fill="#101B36" stroke="#22D3EE" stroke-width="1.5"/>
  <text x="140" y="138" fill="#22D3EE" font-family="'Space Grotesk', sans-serif" font-size="13" font-weight="bold" text-anchor="middle">1. User Action</text>
  <text x="70" y="165" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="11">Modal / NLP Input</text>
  <text x="70" y="185" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">"Pizza ₹450 yesterday"</text>
  <text x="70" y="205" fill="#34D399" font-family="Inter, sans-serif" font-size="10">Dispatches addExpense()</text>

  <!-- Step 2: Store -->
  <rect x="290" y="110" width="200" height="130" rx="10" fill="#101B36" stroke="#7C5CFF" stroke-width="1.5"/>
  <text x="390" y="138" fill="#7C5CFF" font-family="'Space Grotesk', sans-serif" font-size="13" font-weight="bold" text-anchor="middle">2. Zustand State</text>
  <text x="310" y="165" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="11">useAppStore Updates</text>
  <text x="310" y="185" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">expenses: [new, ...prev]</text>
  <text x="310" y="205" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">Persisted to Local/AWS</text>

  <!-- Step 3: Math Engines Branching -->
  <g transform="translate(560, 95)">
    <rect x="0" y="0" width="390" height="60" rx="8" fill="#142145" stroke="#34D399" stroke-width="1"/>
    <text x="15" y="24" fill="#34D399" font-family="Inter, sans-serif" font-size="11" font-weight="bold">A. Budget Orb &amp; Safe-to-Spend</text>
    <text x="15" y="44" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">pctSpent ↑ · Liquid Level drops · Daily Allowance recalculates</text>

    <rect x="0" y="75" width="390" height="60" rx="8" fill="#142145" stroke="#22D3EE" stroke-width="1"/>
    <text x="15" y="99" fill="#22D3EE" font-family="Inter, sans-serif" font-size="11" font-weight="bold">B. Future Spend Forecast</text>
    <text x="15" y="119" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">Conservative, Expected &amp; High run-rate projected to month-end</text>

    <rect x="0" y="150" width="390" height="60" rx="8" fill="#142145" stroke="#F472B6" stroke-width="1"/>
    <text x="15" y="174" fill="#F472B6" font-family="Inter, sans-serif" font-size="11" font-weight="bold">C. Financial Health Score (0–100)</text>
    <text x="15" y="194" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">Budget adherence &amp; spending consistency factors adjusted</text>

    <rect x="0" y="225" width="390" height="60" rx="8" fill="#142145" stroke="#FBBF24" stroke-width="1"/>
    <text x="15" y="249" fill="#FBBF24" font-family="Inter, sans-serif" font-size="11" font-weight="bold">D. Real-Time Alert Engine</text>
    <text x="15" y="269" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">Evaluates 50%, 80%, 100% caps + 2.5× anomaly spike detector</text>
  </g>

  <!-- Connectors -->
  <line x1="230" y1="175" x2="290" y2="175" stroke="#22D3EE" stroke-width="2"/>
  <line x1="490" y1="175" x2="560" y2="125" stroke="#7C5CFF" stroke-width="1.5"/>
  <line x1="490" y1="175" x2="560" y2="200" stroke="#7C5CFF" stroke-width="1.5"/>
  <line x1="490" y1="175" x2="560" y2="275" stroke="#7C5CFF" stroke-width="1.5"/>
  <line x1="490" y1="175" x2="560" y2="350" stroke="#7C5CFF" stroke-width="1.5"/>

  <!-- Step 4: UI Reflection Banner -->
  <rect x="50" y="420" width="900" height="65" rx="10" fill="#162A54" stroke="#34D399" stroke-width="1.2"/>
  <text x="70" y="446" fill="#34D399" font-family="'Space Grotesk', sans-serif" font-size="13" font-weight="bold">4. Zero-Latency Visual Reflection</text>
  <text x="70" y="468" fill="#CBD5E1" font-family="Inter, sans-serif" font-size="11">Budget Orb waves adjust height · Category Moon grows in size · Status glow shifts (Mint → Amber → Coral) · Toast confirmation pops</text>
</svg>
`;

// 3. Entity-Relationship Data Model Diagram
const svgERD = `
<svg width="1000" height="540" viewBox="0 0 1000 540" xmlns="http://www.w3.org/2000/svg">
  <rect width="1000" height="540" rx="16" fill="#070B18" stroke="#1A274E" stroke-width="2"/>
  <text x="50" y="45" fill="#F1F5F9" font-family="'Space Grotesk', sans-serif" font-size="20" font-weight="bold">SpendSphere Entity-Relationship &amp; NoSQL Single-Table Model</text>
  <text x="50" y="70" fill="#94A3B8" font-family="Inter, sans-serif" font-size="12">DynamoDB Partition Key (USER#id) + Sort Key hierarchy ensuring strict per-user data isolation</text>

  <!-- User Entity -->
  <g transform="translate(50, 100)">
    <rect width="260" height="150" rx="8" fill="#101B36" stroke="#7C5CFF" stroke-width="1.5"/>
    <rect width="260" height="30" rx="8" fill="#1A274E"/>
    <text x="130" y="20" fill="#22D3EE" font-family="Inter, sans-serif" font-size="12" font-weight="bold" text-anchor="middle">USER (Parent Aggregate)</text>
    <text x="15" y="52" fill="#F1F5F9" font-family="'JetBrains Mono', monospace" font-size="10.5">PK: USER#&lt;userId&gt; (Partition)</text>
    <text x="15" y="72" fill="#F1F5F9" font-family="'JetBrains Mono', monospace" font-size="10.5">SK: PROFILE#&lt;userId&gt;</text>
    <text x="15" y="94" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">id: string · email: string</text>
    <text x="15" y="112" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">name: string · currency: INR|USD</text>
    <text x="15" y="130" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">createdAt: ISO8601 Timestamp</text>
  </g>

  <!-- Expense Entity -->
  <g transform="translate(370, 100)">
    <rect width="260" height="150" rx="8" fill="#101B36" stroke="#22D3EE" stroke-width="1.5"/>
    <rect width="260" height="30" rx="8" fill="#1A274E"/>
    <text x="130" y="20" fill="#22D3EE" font-family="Inter, sans-serif" font-size="12" font-weight="bold" text-anchor="middle">EXPENSE</text>
    <text x="15" y="52" fill="#F1F5F9" font-family="'JetBrains Mono', monospace" font-size="10.5">PK: USER#&lt;userId&gt;</text>
    <text x="15" y="72" fill="#F1F5F9" font-family="'JetBrains Mono', monospace" font-size="10.5">SK: EXP#&lt;date&gt;#&lt;id&gt;</text>
    <text x="15" y="94" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">amount: number · category: Category</text>
    <text x="15" y="112" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">date: YYYY-MM-DD · notes: string</text>
    <text x="15" y="130" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">paymentMethod: UPI|Card|Cash</text>
  </g>

  <!-- Budget Entity -->
  <g transform="translate(690, 100)">
    <rect width="260" height="150" rx="8" fill="#101B36" stroke="#34D399" stroke-width="1.5"/>
    <rect width="260" height="30" rx="8" fill="#1A274E"/>
    <text x="130" y="20" fill="#34D399" font-family="Inter, sans-serif" font-size="12" font-weight="bold" text-anchor="middle">BUDGET</text>
    <text x="15" y="52" fill="#F1F5F9" font-family="'JetBrains Mono', monospace" font-size="10.5">PK: USER#&lt;userId&gt;</text>
    <text x="15" y="72" fill="#F1F5F9" font-family="'JetBrains Mono', monospace" font-size="10.5">SK: BUDGET#&lt;yyyy-MM&gt;</text>
    <text x="15" y="94" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">month: YYYY-MM · totalLimit: num</text>
    <text x="15" y="112" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">categoryLimits: Record&lt;Cat, num&gt;</text>
    <text x="15" y="130" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">rolloverUnused: boolean</text>
  </g>

  <!-- Bill Entity -->
  <g transform="translate(50, 310)">
    <rect width="260" height="170" rx="8" fill="#101B36" stroke="#F472B6" stroke-width="1.5"/>
    <rect width="260" height="30" rx="8" fill="#1A274E"/>
    <text x="130" y="20" fill="#F472B6" font-family="Inter, sans-serif" font-size="12" font-weight="bold" text-anchor="middle">BILL (Scheduled Payment)</text>
    <text x="15" y="52" fill="#F1F5F9" font-family="'JetBrains Mono', monospace" font-size="10.5">PK: USER#&lt;userId&gt;</text>
    <text x="15" y="72" fill="#F1F5F9" font-family="'JetBrains Mono', monospace" font-size="10.5">SK: BILL#&lt;dueDate&gt;#&lt;id&gt;</text>
    <text x="15" y="94" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">name: string · amount: number</text>
    <text x="15" y="112" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">dueDate: YYYY-MM-DD · paid: bool</text>
    <text x="15" y="130" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">recurrence: monthly|weekly|once</text>
    <text x="15" y="148" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">reminderDays: number (1–7)</text>
  </g>

  <!-- Goal Entity -->
  <g transform="translate(370, 310)">
    <rect width="260" height="170" rx="8" fill="#101B36" stroke="#FBBF24" stroke-width="1.5"/>
    <rect width="260" height="30" rx="8" fill="#1A274E"/>
    <text x="130" y="20" fill="#FBBF24" font-family="Inter, sans-serif" font-size="12" font-weight="bold" text-anchor="middle">SAVINGS GOAL</text>
    <text x="15" y="52" fill="#F1F5F9" font-family="'JetBrains Mono', monospace" font-size="10.5">PK: USER#&lt;userId&gt;</text>
    <text x="15" y="72" fill="#F1F5F9" font-family="'JetBrains Mono', monospace" font-size="10.5">SK: GOAL#&lt;id&gt;</text>
    <text x="15" y="94" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">name: string · targetAmount: num</text>
    <text x="15" y="112" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">currentAmount: num · emoji: string</text>
    <text x="15" y="130" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">color: hex · deadline?: string</text>
    <text x="15" y="148" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">completedAt?: ISO8601 Timestamp</text>
  </g>

  <!-- Wishlist Entity -->
  <g transform="translate(690, 310)">
    <rect width="260" height="170" rx="8" fill="#101B36" stroke="#38BDF8" stroke-width="1.5"/>
    <rect width="260" height="30" rx="8" fill="#1A274E"/>
    <text x="130" y="20" fill="#38BDF8" font-family="Inter, sans-serif" font-size="12" font-weight="bold" text-anchor="middle">WISHLIST ITEM (Cooldown)</text>
    <text x="15" y="52" fill="#F1F5F9" font-family="'JetBrains Mono', monospace" font-size="10.5">PK: USER#&lt;userId&gt;</text>
    <text x="15" y="72" fill="#F1F5F9" font-family="'JetBrains Mono', monospace" font-size="10.5">SK: WISH#&lt;id&gt;</text>
    <text x="15" y="94" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">name: string · amount: number</text>
    <text x="15" y="112" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">cooldownHours: 24 | 48 | 72</text>
    <text x="15" y="130" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">cooldownExpiresAt: Unix ms</text>
    <text x="15" y="148" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">status: waiting|purchased|removed</text>
  </g>

  <!-- 1-to-Many Connectors -->
  <line x1="310" y1="175" x2="370" y2="175" stroke="#7C5CFF" stroke-width="1.5" stroke-dasharray="3"/>
  <line x1="630" y1="175" x2="690" y2="175" stroke="#7C5CFF" stroke-width="1.5" stroke-dasharray="3"/>
  <line x1="180" y1="250" x2="180" y2="310" stroke="#7C5CFF" stroke-width="1.5" stroke-dasharray="3"/>
  <line x1="280" y1="250" x2="390" y2="310" stroke="#7C5CFF" stroke-width="1.5" stroke-dasharray="3"/>
  <line x1="300" y1="230" x2="710" y2="310" stroke="#7C5CFF" stroke-width="1.5" stroke-dasharray="3"/>
</svg>
`;

// 4. Security Architecture & Threat Isolation Diagram
const svgSecurity = `
<svg width="1000" height="480" viewBox="0 0 1000 480" xmlns="http://www.w3.org/2000/svg">
  <rect width="1000" height="480" rx="16" fill="#070B18" stroke="#1A274E" stroke-width="2"/>
  <text x="50" y="45" fill="#F1F5F9" font-family="'Space Grotesk', sans-serif" font-size="20" font-weight="bold">SpendSphere Defense-in-Depth Security Framework</text>
  <text x="50" y="70" fill="#94A3B8" font-family="Inter, sans-serif" font-size="12">Multi-layered confidentiality, per-user data tenancy isolation, and cryptographic integrity</text>

  <!-- Layer 1 -->
  <g transform="translate(50, 105)">
    <rect width="165" height="320" rx="10" fill="#101B36" stroke="#22D3EE" stroke-width="1.5"/>
    <text x="82" y="30" fill="#22D3EE" font-family="'Space Grotesk', sans-serif" font-size="12" font-weight="bold" text-anchor="middle">1. Client Shield</text>
    <text x="14" y="60" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" font-weight="bold">DOMPurify Sanitization</text>
    <text x="14" y="76" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9.5">Prevents stored &amp; reflected XSS attacks in expense notes</text>

    <text x="14" y="115" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" font-weight="bold">Strict Input Typing</text>
    <text x="14" y="131" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9.5">TypeScript strict compile time verification</text>

    <text x="14" y="170" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" font-weight="bold">CORS &amp; Origin Pinning</text>
    <text x="14" y="186" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9.5">Strict HTTP Access-Control-Allow-Origin headers</text>

    <text x="14" y="230" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" font-weight="bold">No Sensitive Leaks</text>
    <text x="14" y="246" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9.5">Passwords &amp; raw keys never logged or stored in cleartext</text>
  </g>

  <!-- Layer 2 -->
  <g transform="translate(235, 105)">
    <rect width="165" height="320" rx="10" fill="#101B36" stroke="#7C5CFF" stroke-width="1.5"/>
    <text x="82" y="30" fill="#7C5CFF" font-family="'Space Grotesk', sans-serif" font-size="12" font-weight="bold" text-anchor="middle">2. Transport Security</text>
    <text x="14" y="60" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" font-weight="bold">TLS 1.3 / HTTPS Only</text>
    <text x="14" y="76" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9.5">End-to-end encrypted packet transit via CloudFront</text>

    <text x="14" y="115" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" font-weight="bold">HSTS Enforcement</text>
    <text x="14" y="131" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9.5">Strict-Transport-Security prevents downgrade attacks</text>

    <text x="14" y="170" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" font-weight="bold">Bearer Auth Headers</text>
    <text x="14" y="186" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9.5">Authorization: Bearer &lt;id_token&gt; header injection</text>
  </g>

  <!-- Layer 3 -->
  <g transform="translate(420, 105)">
    <rect width="165" height="320" rx="10" fill="#101B36" stroke="#FBBF24" stroke-width="1.5"/>
    <text x="82" y="30" fill="#FBBF24" font-family="'Space Grotesk', sans-serif" font-size="12" font-weight="bold" text-anchor="middle">3. Identity &amp; Token</text>
    <text x="14" y="60" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" font-weight="bold">AWS Cognito Auth</text>
    <text x="14" y="76" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9.5">Secure JWT signature validation (RS256)</text>

    <text x="14" y="115" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" font-weight="bold">Claims Verification</text>
    <text x="14" y="131" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9.5">Extracts sub (UUID) directly from verified claims</text>

    <text x="14" y="170" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" font-weight="bold">Token Expiration</text>
    <text x="14" y="186" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9.5">60-minute short-lived access tokens + refresh flow</text>
  </g>

  <!-- Layer 4 -->
  <g transform="translate(605, 105)">
    <rect width="165" height="320" rx="10" fill="#101B36" stroke="#34D399" stroke-width="1.5"/>
    <text x="82" y="30" fill="#34D399" font-family="'Space Grotesk', sans-serif" font-size="12" font-weight="bold" text-anchor="middle">4. Tenant Isolation</text>
    <text x="14" y="60" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" font-weight="bold">Zero Cross-Tenant Leak</text>
    <text x="14" y="76" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9.5">All DB queries hardcoded with PK = USER#userId</text>

    <text x="14" y="125" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" font-weight="bold">No Global Scans</text>
    <text x="14" y="141" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9.5">Users can only query within their partition boundary</text>

    <text x="14" y="180" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" font-weight="bold">IAM Least Privilege</text>
    <text x="14" y="196" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9.5">Lambda execution role restricted strictly to app table</text>
  </g>

  <!-- Layer 5 -->
  <g transform="translate(790, 105)">
    <rect width="160" height="320" rx="10" fill="#101B36" stroke="#F472B6" stroke-width="1.5"/>
    <text x="80" y="30" fill="#F472B6" font-family="'Space Grotesk', sans-serif" font-size="12" font-weight="bold" text-anchor="middle">5. At-Rest Encryption</text>
    <text x="14" y="60" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" font-weight="bold">AWS KMS Integration</text>
    <text x="14" y="76" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9.5">FIPS 140-2 validated hardware key management</text>

    <text x="14" y="125" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" font-weight="bold">AES-256 DynamoDB</text>
    <text x="14" y="141" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9.5">Every financial record, budget limit &amp; bill encrypted</text>

    <text x="14" y="180" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="10.5" font-weight="bold">Audit Logging</text>
    <text x="14" y="196" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9.5">AWS CloudTrail logs all key access &amp; decryption events</text>
  </g>
</svg>
`;

// 5. Budget Orb States Diagram
const svgOrbStates = `
<svg width="1000" height="340" viewBox="0 0 1000 340" xmlns="http://www.w3.org/2000/svg">
  <rect width="1000" height="340" rx="16" fill="#070B18" stroke="#1A274E" stroke-width="2"/>
  <text x="50" y="40" fill="#F1F5F9" font-family="'Space Grotesk', sans-serif" font-size="18" font-weight="bold">Budget Orb Telemetry: Four Dynamic Financial Health States</text>
  <text x="50" y="62" fill="#94A3B8" font-family="Inter, sans-serif" font-size="11.5">Liquid level drops and ambient glow shifts in real time as monthly expenditure progresses toward the ceiling</text>

  <!-- State 1: Healthy -->
  <g transform="translate(70, 90)">
    <circle cx="90" cy="90" r="80" fill="none" stroke="#34D399" stroke-width="1" stroke-dasharray="2 6" opacity="0.4"/>
    <circle cx="90" cy="90" r="65" fill="#101B36" stroke="#34D399" stroke-width="2"/>
    <ellipse cx="90" cy="115" rx="63" ry="35" fill="#34D399" opacity="0.8"/>
    <text x="90" y="78" fill="#F1F5F9" font-family="'Space Grotesk', sans-serif" font-size="15" font-weight="bold" text-anchor="middle">₹34,500</text>
    <text x="90" y="94" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9" text-anchor="middle">remaining</text>
    <text x="90" y="195" fill="#34D399" font-family="'Space Grotesk', sans-serif" font-size="12" font-weight="bold" text-anchor="middle">HEALTHY (&lt; 60%)</text>
    <text x="90" y="215" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10" text-anchor="middle">Mint/Cyan glow · Calm fluid</text>
  </g>

  <!-- State 2: Caution -->
  <g transform="translate(300, 90)">
    <circle cx="90" cy="90" r="80" fill="none" stroke="#FBBF24" stroke-width="1" stroke-dasharray="2 6" opacity="0.4"/>
    <circle cx="90" cy="90" r="65" fill="#101B36" stroke="#FBBF24" stroke-width="2"/>
    <ellipse cx="90" cy="125" rx="63" ry="25" fill="#FBBF24" opacity="0.8"/>
    <text x="90" y="78" fill="#F1F5F9" font-family="'Space Grotesk', sans-serif" font-size="15" font-weight="bold" text-anchor="middle">₹14,200</text>
    <text x="90" y="94" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9" text-anchor="middle">remaining</text>
    <text x="90" y="195" fill="#FBBF24" font-family="'Space Grotesk', sans-serif" font-size="12" font-weight="bold" text-anchor="middle">CAUTION (60%–85%)</text>
    <text x="90" y="215" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10" text-anchor="middle">Amber aura · Reduced safe/day</text>
  </g>

  <!-- State 3: High Spend -->
  <g transform="translate(530, 90)">
    <circle cx="90" cy="90" r="80" fill="none" stroke="#FB7185" stroke-width="1" stroke-dasharray="2 6" opacity="0.4"/>
    <circle cx="90" cy="90" r="65" fill="#101B36" stroke="#FB7185" stroke-width="2"/>
    <ellipse cx="90" cy="138" rx="60" ry="14" fill="#FB7185" opacity="0.85"/>
    <text x="90" y="78" fill="#F1F5F9" font-family="'Space Grotesk', sans-serif" font-size="15" font-weight="bold" text-anchor="middle">₹3,400</text>
    <text x="90" y="94" fill="#94A3B8" font-family="Inter, sans-serif" font-size="9" text-anchor="middle">remaining</text>
    <text x="90" y="195" fill="#FB7185" font-family="'Space Grotesk', sans-serif" font-size="12" font-weight="bold" text-anchor="middle">HIGH SPEND (85%–100%)</text>
    <text x="90" y="215" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10" text-anchor="middle">Coral/Pink bloom · Bill reserve alert</text>
  </g>

  <!-- State 4: Over Budget -->
  <g transform="translate(760, 90)">
    <circle cx="90" cy="90" r="80" fill="none" stroke="#FF0040" stroke-width="1.5" stroke-dasharray="3 3"/>
    <circle cx="90" cy="90" r="65" fill="#101B36" stroke="#FF0040" stroke-width="2.5"/>
    <text x="90" y="74" fill="#FF0040" font-family="'Space Grotesk', sans-serif" font-size="14" font-weight="bold" text-anchor="middle">-₹2,150</text>
    <text x="90" y="92" fill="#FB7185" font-family="Inter, sans-serif" font-size="9" text-anchor="middle">OVER BUDGET</text>
    <text x="90" y="195" fill="#FF0040" font-family="'Space Grotesk', sans-serif" font-size="12" font-weight="bold" text-anchor="middle">OVER BUDGET (&gt; 100%)</text>
    <text x="90" y="215" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10" text-anchor="middle">Crimson alert pulse · Immediate action</text>
  </g>
</svg>
`;

fs.writeFileSync(path.join(DIAGRAMS_DIR, '01_system_architecture.svg'), svgArchitecture);
fs.writeFileSync(path.join(DIAGRAMS_DIR, '02_data_flow.svg'), svgDataFlow);
fs.writeFileSync(path.join(DIAGRAMS_DIR, '03_data_model_erd.svg'), svgERD);
fs.writeFileSync(path.join(DIAGRAMS_DIR, '04_security_framework.svg'), svgSecurity);
fs.writeFileSync(path.join(DIAGRAMS_DIR, '05_orb_states.svg'), svgOrbStates);

console.log('Generated 5 high-resolution architectural SVG diagrams in /docs/diagrams');

// Convert SVGs to PNGs using Playwright
async function convertSvgsToPng() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1050, height: 700 }, deviceScaleFactor: 2 });

  const svgs = [
    '01_system_architecture',
    '02_data_flow',
    '03_data_model_erd',
    '04_security_framework',
    '05_orb_states'
  ];

  for (const s of svgs) {
    const svgPath = path.join(DIAGRAMS_DIR, `${s}.svg`);
    const pngPath = path.join(DIAGRAMS_DIR, `${s}.png`);
    await page.goto('file://' + svgPath.replace(/\\/g, '/'));
    await page.waitForTimeout(400);
    const element = await page.locator('svg');
    await element.screenshot({ path: pngPath });
    console.log(`Converted ${s}.svg -> ${s}.png`);
  }

  await browser.close();
}

convertSvgsToPng().catch(console.error);
