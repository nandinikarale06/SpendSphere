const { chromium } = require('playwright');
const path = require('path');

const BASE_URL = 'http://localhost:5174';
const SCREENSHOT_DIR = path.join(__dirname, 'screenshots');

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2
  });

  const page = await context.newPage();

  console.log('Logging in and setting state in localStorage...');
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
  
  // Use Demo button to trigger store login
  const demoBtn = page.locator('button:has-text("Sign In Demo")');
  await demoBtn.click();
  await page.waitForURL('**/dashboard', { timeout: 10000 });
  await page.waitForTimeout(1000);

  // Helper function to capture clean full page screenshot
  async function snap(route, filename, extraAction) {
    console.log(`Navigating to ${route} -> ${filename}...`);
    // Navigate via client-side routing to keep React store intact!
    await page.evaluate((r) => {
      window.history.pushState({}, '', r);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }, route);
    await page.waitForTimeout(1000);
    if (extraAction) await extraAction();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, filename), fullPage: false });
  }

  // 1. Dashboard
  await snap('/dashboard', '04_dashboard_desktop.png');

  // 2. Affordability Simulator open
  await snap('/dashboard', '05_simulator_desktop.png', async () => {
    const simBtn = page.locator('button:has-text("Simulate Purchase")');
    if (await simBtn.count() > 0) {
      await simBtn.click();
      await page.waitForTimeout(500);
      const itemInput = page.locator('input[placeholder*="item"]');
      if (await itemInput.count() > 0) await itemInput.fill('Wireless Noise-Canceling Headphones');
      const amtInput = page.locator('input[placeholder*="2500"]');
      if (await amtInput.count() > 0) await amtInput.fill('4500');
    }
  });

  // 3. Expenses
  await snap('/expenses', '06_expenses_desktop.png');

  // 4. Add Expense modal
  await snap('/expenses', '07_add_expense_modal.png', async () => {
    const addBtn = page.locator('button:has-text("Add Expense")');
    if (await addBtn.count() > 0) {
      await addBtn.click();
      await page.waitForTimeout(600);
    }
  });

  // 5. Reports
  await snap('/reports', '08_reports_desktop.png');

  // 6. Budget Management
  await snap('/budget', '09_budget_desktop.png');

  // 7. Bills
  await snap('/bills', '10_bills_desktop.png');

  // 8. Forecast
  await snap('/forecast', '11_forecast_desktop.png');

  // 9. Health Score
  await snap('/health', '12_health_desktop.png');

  // 10. Alerts
  await snap('/alerts', '13_alerts_desktop.png');

  // 11. Goals
  await snap('/goals', '14_goals_desktop.png');

  // 12. Wishlist
  await snap('/wishlist', '15_wishlist_desktop.png');

  // 13. Profile
  await snap('/profile', '16_profile_desktop.png');

  // 14. Settings
  await snap('/settings', '17_settings_desktop.png');

  // 15. Scan Receipt (Coming Soon)
  await snap('/scan-receipt', '18_scan_receipt_desktop.png');

  // 16. Demo Tour
  await snap('/demo', '19_demo_tour_desktop.png');

  // 17. Mobile View
  console.log('Capturing mobile view...');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    window.history.pushState({}, '', '/dashboard');
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '20_dashboard_mobile.png') });

  // 18. Light Mode View
  console.log('Capturing light mode view...');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.evaluate(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.classList.add('light');
    window.history.pushState({}, '', '/dashboard');
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '21_dashboard_light_mode.png') });

  await browser.close();
  console.log('Recapture complete! All pages captured with live data.');
}

run().catch(console.error);
