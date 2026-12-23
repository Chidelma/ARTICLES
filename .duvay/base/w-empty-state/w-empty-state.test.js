import { expect, test } from '../../vendor/duvay/sdk/testing.js';

test('w-empty-state renders and has no accessibility errors', async ({ mount, page, accessibilityErrors }) => {
  await mount('<w-empty-state label="Label" placeholder="Placeholder" title="Title" text="Text" value="1" aria-label="Accessible name" alt="Alt text">Body text</w-empty-state>');
  await expect(page.locator('w-empty-state')).toBeAttached();
  const ignore = ['aria-required-children', 'aria-required-parent'];
  expect(await accessibilityErrors({ ignore })).toEqual([]);
});
