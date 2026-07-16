import { test, expect } from '@playwright/test';

test.use({
  browserName: 'msedge',
  channel: 'msedge',
});

test.describe('Dynamics CRM Navigation Tests', () => {
    test.beforeEach(async ({ page }) => {
        // Navigate to Dynamics CRM
        await page.goto('https://bolder-dev.crm17.dynamics.com/');
        await page.waitForLoadState('networkidle');
    });

    test('should explore the main page structure', async ({ page }) => {
        // Wait for page to load
        await page.waitForTimeout(5000);
        
        // Take initial screenshot
        await page.screenshot({ path: 'screenshots/main-page.png', fullPage: true });
        
        // Get page information
        const title = await page.title();
        const url = page.url();
        console.log(`Page Title: ${title}`);
        console.log(`Current URL: ${url}`);
        
        // Check for common CRM elements
        const navigationElements = await page.locator('nav, [role="navigation"], [class*="nav"], [class*="menu"]').count();
        console.log(`Found ${navigationElements} navigation elements`);
        
        // Look for main content areas
        const mainContent = await page.locator('main, [role="main"], [class*="main"], [class*="content"]').count();
        console.log(`Found ${mainContent} main content areas`);
        
        // Check for common CRM sections
        const crmSections = [
            'Accounts', 'Contacts', 'Leads', 'Opportunities', 'Cases',
            'Activities', 'Reports', 'Dashboards', 'Settings'
        ];
        
        for (const section of crmSections) {
            const elements = await page.locator(`text=${section}, [title*="${section}"], [aria-label*="${section}"]`).count();
            if (elements > 0) {
                console.log(`Found ${elements} elements related to "${section}"`);
            }
        }
        
        // Look for any clickable elements
        const clickableElements = await page.locator('a, button, [role="button"], [onclick]').count();
        console.log(`Found ${clickableElements} clickable elements`);
        
        // Log all links on the page
        const links = await page.locator('a').all();
        console.log('All links found:');
        for (let i = 0; i < Math.min(links.length, 20); i++) {
            const link = links[i];
            const text = await link.textContent();
            const href = await link.getAttribute('href');
            if (text && text.trim()) {
                console.log(`  Link ${i + 1}: "${text.trim()}" -> ${href}`);
            }
        }
    });

    test('should test page responsiveness', async ({ page }) => {
        // Test different viewport sizes
        const viewports = [
            { width: 1920, height: 1080, name: 'desktop' },
            { width: 1366, height: 768, name: 'laptop' },
            { width: 768, height: 1024, name: 'tablet' },
            { width: 375, height: 667, name: 'mobile' }
        ];
        
        for (const viewport of viewports) {
            await page.setViewportSize({ width: viewport.width, height: viewport.height });
            await page.waitForTimeout(2000);
            
            await page.screenshot({ 
                path: `screenshots/responsive-${viewport.name}.png`, 
                fullPage: true 
            });
            
            console.log(`Screenshot taken for ${viewport.name} viewport (${viewport.width}x${viewport.height})`);
        }
    });

    test('should analyze page performance', async ({ page }) => {
        // Start performance measurement
        await page.evaluate(() => {
            window.performance.mark('test-start');
        });
        
        // Navigate and wait for load
        await page.goto('https://bolder-dev.crm17.dynamics.com/', { waitUntil: 'networkidle' });
        
        // Measure load time
        const loadTime = await page.evaluate(() => {
            const navigation = performance.getEntriesByType('navigation')[0];
            return {
                loadTime: navigation.loadEventEnd - navigation.loadEventStart,
                domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
                totalTime: navigation.loadEventEnd - navigation.fetchStart
            };
        });
        
        console.log('Performance metrics:');
        console.log(`  Load time: ${loadTime.loadTime}ms`);
        console.log(`  DOM content loaded: ${loadTime.domContentLoaded}ms`);
        console.log(`  Total time: ${loadTime.totalTime}ms`);
        
        // Check for console errors
        const consoleLogs = [];
        page.on('console', msg => {
            if (msg.type() === 'error') {
                consoleLogs.push(`Console Error: ${msg.text()}`);
            }
        });
        
        // Wait a bit to catch any console errors
        await page.waitForTimeout(3000);
        
        if (consoleLogs.length > 0) {
            console.log('Console errors found:');
            consoleLogs.forEach(log => console.log(`  - ${log}`));
        } else {
            console.log('No console errors found');
        }
    });

    test('should test form interactions', async ({ page }) => {
        await page.waitForTimeout(3000);
        
        // Look for any forms on the page
        const forms = await page.locator('form').all();
        console.log(`Found ${forms.length} forms on the page`);
        
        for (let i = 0; i < forms.length; i++) {
            const form = forms[i];
            const formId = await form.getAttribute('id');
            const formClass = await form.getAttribute('class');
            console.log(`Form ${i + 1}: id="${formId}", class="${formClass}"`);
            
            // Get all input fields in this form
            const inputs = await form.locator('input, select, textarea').all();
            console.log(`  Found ${inputs.length} form controls`);
            
            for (let j = 0; j < inputs.length; j++) {
                const input = inputs[j];
                const tagName = await input.evaluate(el => el.tagName);
                const type = await input.getAttribute('type');
                const name = await input.getAttribute('name');
                const id = await input.getAttribute('id');
                const placeholder = await input.getAttribute('placeholder');
                
                console.log(`    ${tagName} ${j + 1}: type="${type}", name="${name}", id="${id}", placeholder="${placeholder}"`);
            }
        }
        
        // Test if we can interact with any visible form elements
        const visibleInputs = await page.locator('input:visible, select:visible, textarea:visible').all();
        console.log(`Found ${visibleInputs.length} visible form controls`);
        
        for (let i = 0; i < Math.min(visibleInputs.length, 5); i++) {
            const input = visibleInputs[i];
            const isEnabled = await input.isEnabled();
            const isVisible = await input.isVisible();
            console.log(`  Input ${i + 1}: enabled=${isEnabled}, visible=${isVisible}`);
        }
    });

    test('should test keyboard navigation', async ({ page }) => {
        await page.waitForTimeout(3000);
        
        // Test Tab navigation
        await page.keyboard.press('Tab');
        await page.waitForTimeout(500);
        
        // Check what element is focused
        const focusedElement = await page.evaluate(() => {
            const active = document.activeElement;
            return {
                tagName: active.tagName,
                type: active.type,
                id: active.id,
                className: active.className
            };
        });
        
        console.log('Focused element after Tab:', focusedElement);
        
        // Test Enter key
        await page.keyboard.press('Enter');
        await page.waitForTimeout(1000);
        
        // Test Escape key
        await page.keyboard.press('Escape');
        await page.waitForTimeout(500);
        
        // Take screenshot after keyboard interactions
        await page.screenshot({ path: 'screenshots/keyboard-navigation.png', fullPage: true });
    });
});
