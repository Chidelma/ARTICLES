import { expect, test } from '@playwright/test';

const name = `Browser-test-${Date.now()}`;
const first = '100% sure: %s, %20 and <b>plain text</b>';
const second = 'A second text.';
const shots = process.env.SHOTS;
const sizes = { phone: { width: 390, height: 844 }, desktop: { width: 1280, height: 800 } };

async function picture(page, label) {
    if (!shots) return;
    for (const [size, viewport] of Object.entries(sizes)) {
        await page.setViewportSize(viewport);
        await page.screenshot({ path: `${shots}/${label}-${size}.png`, animations: 'disabled' });
    }
}

test('creates an article, reads it and edits it', async ({ page }) => {
    const problems = [];
    page.on('pageerror', (error) => problems.push(error.message));
    await page.goto('/');
    await expect(page.getByText('No articles yet').or(page.getByRole('list'))).toBeVisible();
    await picture(page, 'list-at-start');
    await page.getByLabel('New article name').fill('two words');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(page.getByRole('alert')).toContainText('A name uses');
    await expect(page.getByRole('alert')).toHaveCSS('color', 'rgb(179, 38, 30)');
    await page.getByLabel('New article name').fill(name);
    await page.getByRole('button', { name: 'Create' }).click();
    await page.getByLabel('Text').fill(first);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Article saved')).toBeVisible();
    await picture(page, 'edit');
    await page.goto(`/${name}`);
    await expect(page.locator('.body')).toHaveText(first);
    await picture(page, 'read');
    await page.getByRole('link', { name: 'Edit' }).click();
    await page.getByLabel('Text').fill(second);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Article saved')).toBeVisible();
    await page.getByRole('link', { name: 'Cancel' }).click();
    await expect(page.locator('.body')).toHaveText(second);
    await page.goto('/');
    await expect(page.getByText(name)).toBeVisible();
    await picture(page, 'list');
    expect(problems).toEqual([]);
});

test('shows an empty state for a name that does not exist', async ({ page }) => {
    await page.goto('/Nothing-here');
    await expect(page.getByText('No article has this name')).toBeVisible();
    await picture(page, 'missing');
});

test('the service refuses what it must refuse', async ({ request }) => {
    const path = '/api/articles';
    const put = (article, text) => request.put(`${path}/${article}`, { data: { text } });
    expect((await request.get(`${path}/Nothing-here`)).status()).toBe(404);
    expect((await put('bad%21name', 'x')).status()).toBe(400);
    expect((await put('a'.repeat(81), 'x')).status()).toBe(400);
    expect((await put('Large', 'a'.repeat(65537))).status()).toBe(413);
    expect((await put('Percent-text', first)).status()).toBe(200);
    expect((await (await request.get(`${path}/Percent-text`)).json()).text).toBe(first);
});

test('the page links its own tab icon', async ({ page, request }) => {
    await page.goto('/');
    const href = await page.locator('link[rel="icon"]').getAttribute('href');
    expect(href).toBe('/shared/assets/icon.svg');
    const icon = await request.get(href);
    expect(icon.status()).toBe(200);
    expect(await icon.text()).toContain('<svg');
});

test('every page has a tab title', async ({ page }) => {
    const article = 'Title-test';
    await page.request.put(`/api/articles/${article}`, { data: { text: first } });
    const titles = {
        '/': 'Articles',
        [`/${article}`]: `${article} · Articles`,
        [`/edit/${article}`]: `Edit ${article} · Articles`,
        '/Nothing-here': 'Nothing-here · Articles',
    };
    for (const [path, title] of Object.entries(titles)) {
        await page.goto(path);
        await expect(page).toHaveTitle(title);
    }
});

test('the top bar has only a line below it', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('header.w-app-bar')).toHaveCSS('border-bottom-width', '1px');
    for (const side of ['top', 'left', 'right']) {
        await expect(page.locator('w-app-bar')).toHaveCSS(`border-${side}-width`, '0px');
    }
});

test.describe('with the system set to dark', () => {
    test.use({ colorScheme: 'dark' });

    test('every page has the dark background and light text', async ({ page }) => {
        await page.request.put('/api/articles/Dark-test', { data: { text: first } });
        for (const path of ['/', '/Dark-test', '/edit/Dark-test', '/Nothing-here']) {
            await page.goto(path);
            await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(28, 34, 36)');
            await expect(page.locator('body')).toHaveCSS('color', 'rgb(238, 238, 238)');
        }
    });

    test('an error uses the dark error colour', async ({ page }) => {
        await page.goto('/');
        await page.getByLabel('New article name').fill('two words');
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(page.getByRole('alert')).toHaveCSS('color', 'rgb(242, 184, 181)');
    });
});
