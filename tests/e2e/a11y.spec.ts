import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { mockManifest } from './fixtures';

const routes = ['/', '/download', '/releases', '/docs', '/faq', '/integrations'];

for (const route of routes) {
  test(`sin violaciones WCAG 2.1 AA en ${route}`, async ({ page }) => {
    await mockManifest(page, 'unavailable');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(route);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((animation) => animation.effect?.getTiming().iterations !== Infinity)
          .map((animation) => animation.finished),
      ),
    );

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    expect(
      results.violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        nodes: violation.nodes.map((node) => node.target.join(' ')),
      })),
    ).toEqual([]);
  });
}
