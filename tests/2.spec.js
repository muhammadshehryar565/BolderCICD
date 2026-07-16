const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    headless: false
  });
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto('https://login.microsoftonline.com/402bdfeb-744b-4ed8-bf55-c5d14c7ab09f/oauth2/authorize?client_id=00000007-0000-0000-c000-000000000000&response_type=code%20id_token&scope=openid%20profile&state=OpenIdConnect.AuthenticationProperties%3DMAAAACk2dc_wmBHwqiEADTqDIWcl8azN-j_mfOsseOZkcoLKcsFTZbbyukepmYA_Pdm_pQEAAAABAAAACS5yZWRpcmVjdFpodHRwczovL2JvbGRlci1kZXYuY3JtMTcuZHluYW1pY3MuY29tL21haW4uYXNweD9hcHBpZD03MTlhZTU1Ny0xYTUwLTQ3NjctYjg0Mi1iYTA5MGEzYTdlZGY%26ReplyUrl%3DMAAAACk2dc%252fwmBHwqiEADTqDIWem6egnib4sOlRvhHbUZ6tNJXy3wEFOg1qgBczvSJtCe2h0dHBzOi8vZ3ZhLS1jaGVjcm1saXZlc2c2MDIuY3JtMTcuZHluYW1pY3MuY29tLw%253d%253d%26RedirectTo%3DMAAAACk2dc%252fwmBHwqiEADTqDIWeiMChR3L8qr9SE%252f1uxz307tnK5QPZLO9ncRgAKZ23%252fcmh0dHBzOi8vYm9sZGVyLWRldi5jcm0xNy5keW5hbWljcy5jb20v%26RedirectToForMcas%3Dhttps%253a%252f%252fbolder-dev.crm17.dynamics.com%252fmain.aspx%253fappid%253d719ae557-1a50-4767-b842-ba090a3a7edf&response_mode=form_post&nonce=639058805767877175.NjQ2NmJjYjItYzBjNi00ZGU3LTk2NGQtOWRhNzgwNzBkY2IxNjkyNzllODgtMjZmOS00YzdmLTg0YzUtM2I2Y2U4NGFkZmQ3&redirect_uri=https%3A%2F%2Fgva--checrmlivesg602.crm17.dynamics.com%2F&max_age=86400&claims=%7B%22id_token%22%3A%7B%22xms_cc%22%3A%7B%22values%22%3A%5B%22CP1%22%5D%7D%7D%7D&x-client-SKU=ID_NET472&x-client-ver=8.14.0.0&sso_reload=true');
  await page.getByRole('textbox', { name: 'Enter your email, phone, or' }).click();
  await page.getByRole('textbox', { name: 'Enter your email, phone, or' }).click();
  await page.getByRole('textbox', { name: 'Enter your email, phone, or' }).click();
  await page.getByRole('textbox', { name: 'Enter your email, phone, or' }).click();
  await page.getByRole('textbox', { name: 'Enter your email, phone, or' }).click();
  await page.getByRole('textbox', { name: 'Enter your email, phone, or' }).click();
  await page.getByRole('textbox', { name: 'Enter your email, phone, or' }).fill('rayan.ahmad@amcin365.com');
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('textbox', { name: 'Enter the password for rayan.' }).click();
  await page.getByRole('textbox', { name: 'Enter the password for rayan.' }).fill('HOh12345');
  await page.close();

  // ---------------------
  await context.close();
  await browser.close();
})();