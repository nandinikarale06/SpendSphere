const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const BASE_URL = 'http://localhost:5174';
const SCREENSHOT_DIR = path.join(__dirname, 'screenshots');

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2
  });

  const page = await context.newPage();

  console.log('1. Capturing Landing Page...');
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01_landing_desktop.png') });

  console.log('2. Capturing Login Page...');
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02_login_desktop.png') });

  console.log('3. Capturing Signup Page...');
  await page.goto(`${BASE_URL}/signup`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03_signup_desktop.png') });

  console.log('4. Logging in as Demo User...');
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
  // Click demo button
  const demoBtn = await page.locator('button:has-text("Sign In Demo")');
  if (await demoBtn.count() > 0) {
    await demoBtn.first().click();
  } else {
    // fallback fill and submit
    await page.fill('input[type="email"]', 'demo@spendsphere.app');
    await page.click('button[type="submit"]');
  }
  await page.waitForURL('**/dashboard', { timeout: 8000 });
  await page.waitForTimeout(1500);

  console.log('5. Capturing Dashboard (Budget Orb)...');
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04_dashboard_desktop.png') });

  console.log('6. Capturing Affordability Simulator on Dashboard...');
  const simToggle = await page.locator('button:has-text("Simulate Purchase")');
  if (await simToggle.count() > 0) {
    await simToggle.first().click();
    await page.waitForTimeout(800);
    // Fill a sample simulation purchase
    const itemInput = await page.locator('input[placeholder*="Nike Shoes"]');
    if (await itemInput.count() > 0) {
      await itemInput.fill('Noise Smartwatch');
      const amtInput = await page.locator('input[placeholder*="2500"]');
      if (await amtInput.count() > 0) await amtInput.fill('3500');
    }
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05_simulator_desktop.png') });
    // Close simulator
    const closeSim = await page.locator('button:has-text("Close Simulator")');
    if (await closeSim.count() > 0) await closeSim.first().click();
  }

  console.log('7. Capturing Expenses Page & Add Expense Modal...');
  await page.goto(`${BASE_URL}/expenses`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06_expenses_desktop.png') });

  // Open Add Expense modal
  const addExpBtn = await page.locator('button:has-text("Add Expense")');
  if (await addExpBtn.count() > 0) {
    await addExpBtn.first().click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '07_add_expense_modal.png') });
    // close modal
    const closeBtn = await page.locator('button:has-text("Cancel")');
    if (await closeBtn.count() > 0) await closeBtn.first().click();
  }

  console.log('8. Capturing Reports Page...');
  await page.goto(`${BASE_URL}/reports`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '08_reports_desktop.png') });

  console.log('9. Capturing Budget Management Page...');
  await page.goto(`${BASE_URL}/budget`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '09_budget_desktop.png') });

  console.log('10. Capturing Bills & Calendar Page...');
  await page.goto(`${BASE_URL}/bills`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '10_bills_desktop.png') });

  console.log('11. Capturing Forecast Page...');
  await page.goto(`${BASE_URL}/forecast`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '11_forecast_desktop.png') });

  console.log('12. Capturing Health Score Page...');
  await page.goto(`${BASE_URL}/health`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '12_health_desktop.png') });

  console.log('13. Capturing Alerts Page...');
  await page.goto(`${BASE_URL}/alerts`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '13_alerts_desktop.png') });

  console.log('14. Capturing Goals Page...');
  await page.goto(`${BASE_URL}/goals`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '14_goals_desktop.png') });

  console.log('15. Capturing Wishlist / Cooldown Page...');
  await page.goto(`${BASE_URL}/wishlist`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '15_wishlist_desktop.png') });

  console.log('16. Capturing Profile Page...');
  await page.goto(`${BASE_URL}/profile`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '16_profile_desktop.png') });

  console.log('17. Capturing Settings Page...');
  await page.goto(`${BASE_URL}/settings`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '17_settings_desktop.png') });

  console.log('18. Capturing Coming Soon / Scan Receipt Page...');
  await page.goto(`${BASE_URL}/scan-receipt`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '18_scan_receipt_desktop.png') });

  console.log('19. Capturing Presentation Tour Page...');
  await page.goto(`${BASE_URL}/demo`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '19_demo_tour_desktop.png') });

  console.log('20. Capturing Mobile Viewport (Dashboard)...');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE_URL}/dashboard`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '20_dashboard_mobile.png') });

  console.log('21. Capturing Light Mode Dashboard...');
  await page.setViewportSize({ width: 1440, height: 900 });
  // Toggle light mode via localStorage or store
  await page.evaluate(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.classList.add('light');
    const store = JSON.parse(localStorage.getItem('spendsphere_settings') || '{}');
    localStorage.setItem('spendsphere_theme', 'light');
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '21_dashboard_light_mode.png') });

  await browser.close();
  console.log('All screenshots captured successfully in /docs/screenshots!');
}

run().catch(err => {
  console.error('Screenshot script error:', err);
  process.exit(1);
});
