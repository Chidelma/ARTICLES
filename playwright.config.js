import { defineConfig } from '@playwright/test';

export default defineConfig({
    testDir: 'tests/browser',
    workers: 1,
    reporter: 'line',
    use: { baseURL: process.env.ARTICLES_URL ?? 'http://127.0.0.1:8080' },
});
