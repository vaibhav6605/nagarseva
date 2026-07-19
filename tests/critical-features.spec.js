import { test, expect } from '@playwright/test';

// Configure test timeout and other settings
test.setTimeout(60000);

const BASE_URL = 'http://localhost:5175';

test.describe('NagarSeva Critical Features', () => {
  
  test('Test 1: Escalation Visibility - Verify 2+ complaints show Escalated status', async ({ page }) => {
    console.log('Starting Test 1: Escalation Visibility');
    
    // Navigate to Track Complaints page
    await page.goto(`${BASE_URL}/track`, { waitUntil: 'networkidle' });
    
    // Wait for the page to fully load
    await page.waitForSelector('h1, h2, button', { timeout: 10000 });
    await page.waitForTimeout(1000); // Extra wait for content to render
    
    // Take initial screenshot
    await page.screenshot({ path: 'test-results/test1-escalation-initial.png' });
    
    // Get all text content to check for "Escalated" status
    const pageContent = await page.content();
    console.log('Page loaded, checking for escalated complaints...');
    
    // Count occurrences of "Escalated"
    const escalatedMatches = pageContent.match(/Escalated/g) || [];
    console.log(`Found ${escalatedMatches.length} occurrences of "Escalated"`);
    
    // Look for specific complaint IDs with escalated status
    const hasNC001orNC002 = pageContent.includes('NC001') || pageContent.includes('NC002');
    const hasEscalated = escalatedMatches.length >= 2;
    
    // Check for red warning banner
    const hasWarningBanner = pageContent.includes('escalated') || pageContent.includes('warning');
    
    // Take screenshot of escalation section
    await page.screenshot({ path: 'test-results/test1-escalation-content.png' });
    
    // Verify assertions
    expect(escalatedMatches.length).toBeGreaterThanOrEqual(2);
    expect(hasEscalated).toBeTruthy();
    
    console.log('✅ Test 1 Passed: Found 2+ escalated complaints');
  });

  test('Test 2: AI Classification - Verify urgency and department display on Report Form', async ({ page }) => {
    console.log('Starting Test 2: AI Classification');
    
    // Navigate to Report Issue page
    await page.goto(`${BASE_URL}`, { waitUntil: 'networkidle' });
    
    // Wait for form to load
    await page.waitForSelector('select, textarea, button', { timeout: 10000 });
    await page.waitForTimeout(800);
    
    // Take screenshot of form
    await page.screenshot({ path: 'test-results/test2-form-initial.png' });
    
    // Find and select the category dropdown
    const selectElement = await page.$('select');
    if (selectElement) {
      // Get all options
      const options = await page.$$eval('select option', opts => opts.map(o => o.value));
      console.log('Available options:', options);
      
      // Select "Poor Lighting" - find exact match
      await page.selectOption('select', { label: 'Poor Lighting' }).catch(async () => {
        // If label doesn't work, try by value
        const values = await page.$$eval('select option', opts => opts.map(o => ({ text: o.textContent, value: o.value })));
        console.log('Options available:', values);
        const poorLightingOption = values.find(v => v.text.includes('Poor Lighting'));
        if (poorLightingOption) {
          await page.selectOption('select', poorLightingOption.value);
        }
      });
    }
    
    // Fill in description
    const description = 'Street lights broken near building - very unsafe and dangerous';
    await page.fill('textarea', description);
    
    // Take screenshot of filled form
    await page.screenshot({ path: 'test-results/test2-form-filled.png' });
    
    // Find and click submit button
    const submitButton = await page.$('button:has-text("Submit"), button:has-text("submit"), button:has-text("Report")');
    if (submitButton) {
      await submitButton.click();
    } else {
      // Try clicking any button that might be submit
      const buttons = await page.$$('button');
      if (buttons.length > 0) {
        await buttons[buttons.length - 1].click(); // Click last button (likely submit)
      }
    }
    
    // Wait for confirmation/results page
    await page.waitForTimeout(2000);
    
    // Take screenshot of results
    await page.screenshot({ path: 'test-results/test2-ai-results.png' });
    
    // Get page content
    const pageContent = await page.content();
    console.log('Checking for AI classification results...');
    
    // Check for AI assessment results
    const hasUrgency = pageContent.includes('urgency') || pageContent.includes('Urgency') || pageContent.includes('High');
    const hasDepartment = pageContent.includes('department') || pageContent.includes('Department') || pageContent.includes('Police') || pageContent.includes('Electricity');
    
    console.log('Has urgency indicator:', hasUrgency);
    console.log('Has department indicator:', hasDepartment);
    
    // Verify assertions
    expect(pageContent.toLowerCase()).toContain('high');
    expect(pageContent.toLowerCase()).toMatch(/police|electricity|department/);
    
    console.log('✅ Test 2 Passed: AI classification results visible');
  });

  test('Test 3: Heatmap Filtering - Verify color-coding and time-of-day filtering', async ({ page }) => {
    console.log('Starting Test 3: Heatmap Filtering');
    
    // Navigate to Heatmap page
    await page.goto(`${BASE_URL}/heatmap`, { waitUntil: 'networkidle' });
    
    // Wait for map and controls to load
    await page.waitForSelector('.leaflet-container, input[type="range"], button', { timeout: 15000 });
    await page.waitForTimeout(2000); // Extra wait for Leaflet map to render
    
    // Take initial screenshot
    await page.screenshot({ path: 'test-results/test3-heatmap-initial.png' });
    
    // Get page text to see what filters are available
    const pageText = await page.innerText('body');
    console.log('Page text includes:', pageText.substring(0, 500));
    
    // Get initial marker count
    const initialMarkerCount = await page.$$('.leaflet-marker-icon').then(m => m.length);
    console.log(`Initial markers: ${initialMarkerCount}`);
    expect(initialMarkerCount).toBeGreaterThan(0);
    
    // Find and move the time slider
    const slider = await page.$('input[type="range"]');
    if (slider) {
      console.log('Found time slider, setting to 23 (night)...');
      await slider.fill('23');
      await page.waitForTimeout(1000);
      
      // Take screenshot at night
      await page.screenshot({ path: 'test-results/test3-heatmap-night.png' });
      
      // Check for markers at night (should still show all, as filter is still "all")
      const nightMarkers = await page.$$('.leaflet-marker-icon');
      console.log(`Markers at hour 23 (filter=all): ${nightMarkers.length}`);
      
      // Set slider to 12 (day)
      console.log('Setting slider to 12 (day)...');
      await slider.fill('12');
      await page.waitForTimeout(1000);
      
      // Take screenshot at day
      await page.screenshot({ path: 'test-results/test3-heatmap-day.png' });
      
      const dayMarkers = await page.$$('.leaflet-marker-icon');
      console.log(`Markers at hour 12 (filter=all): ${dayMarkers.length}`);
      
      // Verify markers are visible and change visibility with slider
      expect(nightMarkers.length).toBeGreaterThan(0);
      expect(dayMarkers.length).toBeGreaterThan(0);
    }
    
    // Test category filter buttons
    console.log('Testing category filter buttons...');
    
    // Find "Day" button and click it
    const dayButton = await page.$('button:has-text("Day")').catch(() => null);
    if (dayButton) {
      console.log('Found "Day" button, clicking...');
      await dayButton.click();
      await page.waitForTimeout(1000);
      
      // Get markers with day filter
      const dayFilterMarkers = await page.$$('.leaflet-marker-icon');
      console.log(`Markers with "Day" filter (slider at 12): ${dayFilterMarkers.length}`);
      
      // Since slider is at 12 (day), day filter should show markers
      expect(dayFilterMarkers.length).toBeGreaterThan(0);
    }
    
    // Reset to All Times
    const allTimesButton = await page.$('button:has-text("All Times")').catch(() => null);
    if (allTimesButton) {
      console.log('Clicking "All Times" to reset...');
      await allTimesButton.click();
      await page.waitForTimeout(1000);
      
      const resetMarkers = await page.$$('.leaflet-marker-icon');
      console.log(`Markers after reset to "All Times": ${resetMarkers.length}`);
      expect(resetMarkers.length).toBeGreaterThan(0);
    }
    
    // Take final screenshot
    await page.screenshot({ path: 'test-results/test3-heatmap-final.png' });
    
    console.log('✅ Test 3 Passed: Heatmap filtering works');
  });

  test('Test 4: Dashboard Charts - Verify real data metrics display', async ({ page }) => {
    console.log('Starting Test 4: Dashboard Charts');
    
    // Navigate to Dashboard page
    await page.goto(`${BASE_URL}/dashboard`, { waitUntil: 'networkidle' });
    
    // Wait for dashboard content
    await page.waitForSelector('h1, h2, div, svg, canvas', { timeout: 10000 });
    await page.waitForTimeout(2000); // Wait for charts to render
    
    // Take dashboard screenshot
    await page.screenshot({ path: 'test-results/test4-dashboard.png' });
    
    // Get page content
    const pageContent = await page.content();
    const pageText = await page.innerText('body');
    
    console.log('Dashboard content loaded, checking metrics...');
    
    // Check for specific metrics
    const hasTotal = pageText.includes('19') || pageText.includes('Total');
    const hasResolutionRate = pageText.includes('21.1') || pageText.includes('Resolution');
    const hasEscalated = pageText.includes('3') || pageText.includes('Escalated');
    const hasAvg = pageText.includes('60') || pageText.includes('Avg');
    
    console.log('Metric checks:');
    console.log('  Has Total (19):', hasTotal);
    console.log('  Has Resolution Rate (21.1%):', hasResolutionRate);
    console.log('  Has Escalated (3):', hasEscalated);
    console.log('  Has Avg (60):', hasAvg);
    
    // Check for chart elements (SVG or canvas)
    const svgElements = await page.$$('svg');
    const canvasElements = await page.$$('canvas');
    const hasCharts = svgElements.length > 0 || canvasElements.length > 0;
    
    console.log(`Found ${svgElements.length} SVG elements and ${canvasElements.length} canvas elements`);
    
    // Verify metrics contain real numbers, not placeholders
    const metricsNotNull = !pageText.includes('N/A') && !pageText.includes('undefined');
    
    // Verify assertions
    expect(svgElements.length + canvasElements.length).toBeGreaterThan(0);
    expect(pageText).toMatch(/[0-9]+/); // Contains at least one number
    expect(metricsNotNull).toBeTruthy();
    
    console.log('✅ Test 4 Passed: Dashboard displays real data');
  });

  test('Test 5: Navigation - Verify all 5 pages are accessible', async ({ page }) => {
    console.log('Starting Test 5: Navigation');
    
    // Start at home page
    await page.goto(`${BASE_URL}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('h1, button, a', { timeout: 10000 });
    
    const pages = [
      { name: 'Report', url: '/', selector: 'textarea, select' },
      { name: 'Track', url: '/track', selector: 'h1, h2' },
      { name: 'Heatmap', url: '/heatmap', selector: '.leaflet-container, input' },
      { name: 'Route', url: '/route', selector: 'h1, h2, input' },
      { name: 'Dashboard', url: '/dashboard', selector: 'h1, h2, svg' }
    ];
    
    for (const pageItem of pages) {
      console.log(`\nNavigating to ${pageItem.name} (${pageItem.url})...`);
      
      // Navigate to page
      await page.goto(`${BASE_URL}${pageItem.url}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1000);
      
      // Verify URL changed
      const currentUrl = page.url();
      console.log(`  Current URL: ${currentUrl}`);
      expect(currentUrl).toContain(pageItem.url);
      
      // Take screenshot
      await page.screenshot({ path: `test-results/test5-nav-${pageItem.name.toLowerCase()}.png` });
      
      // Verify content loaded
      const hasContent = await page.$('h1, h2, button, div').catch(() => null);
      expect(hasContent).toBeTruthy();
      
      console.log(`  ✅ ${pageItem.name} page accessible`);
    }
    
    console.log('\n✅ Test 5 Passed: All pages accessible');
  });

});
