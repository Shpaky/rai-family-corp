import { expect, test } from '@playwright/test';

for (const locale of ['', 'ru/']) {
  test(`catalogue availability, reload and reset: ${locale || 'en'}`, async ({ page }) => {
    const path = `${locale}directions/`;
    await page.goto(path);
    const cards = page.locator('[data-catalog] li[data-status]');
    const statuses = await cards.evaluateAll((items) => items.map((item) => item.dataset.status!));
    expect(statuses.length).toBeGreaterThan(0);

    const checkSelection = async (...selected: string[]) => {
      const expected = statuses.filter((status) => !selected.length || selected.includes(status));
      const visible = page.locator('[data-catalog] li[data-status]:visible');
      await expect(visible).toHaveCount(expected.length);
      expect(
        await visible.evaluateAll((items) => items.map((item) => item.dataset.status)),
      ).toEqual(expected);
      await expect(page.locator('[data-catalog-count]')).toHaveText(
        new RegExp(`\\b${expected.length}$`),
      );
      expect(new URL(page.url()).searchParams.get('status')).toBe(selected.join(',') || null);
    };

    await checkSelection();
    await page.goto(`${path}?status=on-order`);
    await expect(page.locator('input[value="on-order"]')).toBeChecked();
    await checkSelection('on-order');
    await page.locator('input[value="coming"]').check();
    await checkSelection('on-order', 'coming');
    await page.reload();
    await checkSelection('on-order', 'coming');
    await page.locator('[data-catalog-filters] button[type="reset"]').click();
    await checkSelection();
    await expect(page.locator('[data-catalog-filters] input:checked')).toHaveCount(0);
  });
}
