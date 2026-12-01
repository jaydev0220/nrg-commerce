import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const locales = [
	{
		prefix: '',
		headings: [
			'從標準產品採購，到專屬規格需求',
			'核心服務',
			'從需求到供應',
			'告訴我們您的專案需求',
			'讓我們一起探索合適的供應方案'
		],
		cta: '提出企業採購洽詢',
		inquiry: '企業採購 (B2B)'
	},
	{
		prefix: '/en',
		headings: [
			'From Standard Labware to Custom Specifications',
			'Core Capabilities',
			'From Requirements to Supply',
			'Tell Us About Your Project',
			'Find a Supply Option That Fits'
		],
		cta: 'Start a B2B Inquiry',
		inquiry: 'Enterprise (B2B)'
	}
];

for (const { prefix, headings, cta, inquiry } of locales) {
	test(`${prefix}/capabilities/ presents a localized path from services to a B2B inquiry`, async ({
		page
	}) => {
		const errors: string[] = [];
		page.on('pageerror', (error) => errors.push(error.message));
		await page.goto(`${prefix}/capabilities/`);

		await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
		await expect(page.locator('main h2')).toHaveText(headings);
		const core = page.getByRole('region', { name: headings[1] });
		await expect(core.getByRole('article')).toHaveCount(3);
		await expect(core.locator('svg[aria-hidden="true"][focusable="false"]')).toHaveCount(3);
		await expect(page.getByRole('region', { name: headings[2] }).getByRole('listitem')).toHaveCount(
			4
		);
		await expect(page.getByRole('region', { name: headings[3] }).getByRole('listitem')).toHaveCount(
			5
		);

		const link = page.getByRole('link', { name: cta });
		await expect(link).toHaveAttribute('href', `${prefix}/contact/?type=b2b`);
		await link.focus();
		await expect(link).toBeFocused();
		await link.press('Enter');
		await expect(page).toHaveURL(`${prefix}/contact/?type=b2b`);
		await expect(page.locator('#inquiry-type')).toHaveValue(inquiry);
		expect(errors).toEqual([]);
	});

	test(`${prefix}/capabilities/ adapts service order and illustrations across viewports and themes`, async ({
		page
	}) => {
		await page.goto(`${prefix}/capabilities/`);
		const theme = page.getByRole('button', { name: 'Toggle theme' }).filter({ visible: true });
		const articles = page.locator('#core-capabilities ~ div article');
		const outline = articles.first().locator('svg [stroke="var(--illustration-outline)"]').first();
		const lightStroke = await outline.evaluate((element) => getComputedStyle(element).stroke);

		for (const mode of ['light', 'dark']) {
			await page.setViewportSize({ width: 1440, height: 900 });
			if (mode === 'dark') {
				await theme.click();
				await expect(page.locator('html')).toHaveClass(/\bdark\b/u);
				expect(await outline.evaluate((element) => getComputedStyle(element).stroke)).not.toBe(
					lightStroke
				);
			}
			const result = await new AxeBuilder({ page })
				.include('main')
				.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
				.analyze();
			expect(result.violations).toEqual([]);

			for (const width of [320, 375, 390, 768, 1024, 1280, 1440, 1920]) {
				await page.setViewportSize({ width, height: 900 });
				const layout = await articles.evaluateAll((elements) =>
					elements.map((article) => {
						const heading = article.querySelector('h3')!.getBoundingClientRect();
						const art = article.querySelector('svg')!.getBoundingClientRect();
						const copy = article.lastElementChild!.getBoundingClientRect();
						return {
							left: art.right <= heading.left,
							right: art.left >= heading.right,
							stacked: art.top >= heading.bottom && copy.top >= art.bottom,
							ratio: art.width / art.height
						};
					})
				);
				expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
				expect(
					layout.map(({ left, right, stacked }) =>
						stacked ? 'stacked' : left ? 'left' : right ? 'right' : 'overlap'
					)
				).toEqual(width < 1024 ? ['stacked', 'stacked', 'stacked'] : ['left', 'right', 'left']);
				for (const { ratio } of layout) expect(ratio).toBeCloseTo(4 / 3);
			}
		}
	});
}

test('switching language updates the capabilities content', async ({ page }) => {
	await page.goto('/capabilities/');
	await page.getByRole('button', { name: 'Switch language' }).first().click();
	await page.getByRole('option', { name: 'English', exact: true }).click();
	await expect(page).toHaveURL('/en/capabilities/');
	await expect(page.locator('main h2')).toHaveText(locales[1].headings);
});
