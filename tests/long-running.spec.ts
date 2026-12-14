import { expect, test, type Page } from '@playwright/test';

/**
 * Bu senaryolar 10 dakikadan UZUN sürer.
 * Global timeout (30 sn) her test için test.setTimeout ile aşılır.
 */

const MINUTE = 60_000;

async function renderCounter(page: Page) {
  await page.setContent(`
    <main>
      <h1>Long running job</h1>
      <button type="button" id="tick">Tick</button>
      <output id="count">0</output>
      <script>
        document.querySelector('#tick').addEventListener('click', () => {
          const el = document.querySelector('#count');
          el.textContent = String(Number(el.textContent) + 1);
        });
      </script>
    </main>
  `);
}

/** Her dakika bir adım çalıştırarak toplam `minutes` dakika boyunca sayfayı meşgul eder. */
async function runForMinutes(page: Page, minutes: number) {
  for (let i = 1; i <= minutes; i++) {
    await test.step(`minute ${i}/${minutes}`, async () => {
      await page.waitForTimeout(MINUTE);
      await page.locator('#tick').click();
      await expect(page.locator('#count')).toHaveText(String(i));
    });
  }
}

test.describe('Long running scenarios', () => {
  test('passes after 11 minutes @long', async ({ page }) => {
    test.setTimeout(15 * MINUTE);
    await renderCounter(page);

    await runForMinutes(page, 11);

    await expect(page.locator('#count')).toHaveText('11');
  });

  test('passes after 12 minutes of polling @long', async ({ page }) => {
    test.setTimeout(15 * MINUTE);
    await page.setContent(`
      <main>
        <p id="status">Processing...</p>
        <script>
          // 12 dakika sonra iş tamamlanıyor
          setTimeout(() => {
            document.querySelector('#status').textContent = 'Completed';
          }, 12 * 60 * 1000);
        </script>
      </main>
    `);

    await expect(page.locator('#status')).toHaveText('Completed', { timeout: 13 * MINUTE });
  });

  test('fails after 11 minutes @long @fail', async ({ page }) => {
    test.setTimeout(15 * MINUTE);
    await renderCounter(page);

    await runForMinutes(page, 11);

    // 11 dakika sonra bilerek yanlış değer bekleniyor
    await expect(page.locator('#count')).toHaveText('99');
  });
});
