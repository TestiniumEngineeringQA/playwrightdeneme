import { expect, test } from '@playwright/test';

/**
 * Bu senaryolar bilerek FAIL olacak şekilde yazılmıştır.
 * Raporlama / hata yakalama akışlarını test etmek için kullanılır.
 */
test.describe('Failing scenarios', () => {
  test('wrong text assertion fails @fail', async ({ page }) => {
    await page.setContent(`
      <main>
        <h1>Order Summary</h1>
        <output data-testid="total">100 TL</output>
      </main>
    `);

    // Beklenen değer bilerek yanlış
    await expect(page.getByTestId('total')).toHaveText('250 TL');
  });

  test('missing element click times out @fail', async ({ page }) => {
    await page.setContent(`
      <main>
        <button type="button" id="save">Save</button>
      </main>
    `);

    // Sayfada olmayan bir butona tıklanmaya çalışılıyor
    await page.getByRole('button', { name: 'Delete' }).click({ timeout: 5_000 });
  });

  test('hidden element visibility check fails @fail', async ({ page }) => {
    await page.setContent(`
      <main>
        <p id="error" hidden>Something went wrong</p>
      </main>
    `);

    await expect(page.locator('#error')).toBeVisible();
  });

  test('unexpected runtime error is thrown @fail', async ({ page }) => {
    await page.setContent(`<main><h1>Profile</h1></main>`);

    const heading = await page.locator('h1').textContent();
    if (heading !== 'Dashboard') {
      throw new Error(`Unexpected page heading: "${heading}"`);
    }
  });

  test('multiple soft assertions fail @fail', async ({ page }) => {
    await page.setContent(`
      <form>
        <input aria-label="Name" value="Furkan" />
        <input aria-label="City" value="Istanbul" />
        <input aria-label="Age" value="30" />
      </form>
    `);

    await expect.soft(page.getByLabel('Name')).toHaveValue('Ahmet');
    await expect.soft(page.getByLabel('City')).toHaveValue('Ankara');
    await expect.soft(page.getByLabel('Age')).toHaveValue('30');
  });

  test('test exceeds its timeout @fail', async ({ page }) => {
    test.setTimeout(10_000);
    await page.setContent(`<main><h1>Slow page</h1></main>`);

    // Test zaman aşımından daha uzun bekliyor
    await page.waitForTimeout(20_000);
  });
});
