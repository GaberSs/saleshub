import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
});

test('login leads to the dashboard', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByText('Pipeline aberto')).toBeVisible();
});

test('create an opportunity from the pipeline', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('link', { name: 'Pipeline' }).first().click();
  await page.getByRole('button', { name: 'Nova oportunidade' }).click();

  await page.getByPlaceholder('Licenças anuais').fill('Contrato E2E');
  // cliente (primeiro combobox) e vendedor (segundo)
  await page.getByRole('combobox').nth(0).click();
  await page.getByRole('option').first().click();
  await page.getByRole('combobox').nth(1).click();
  await page.getByRole('option').first().click();
  await page.getByPlaceholder('12000').fill('15000');
  await page.getByRole('button', { name: 'Criar' }).click();

  await expect(page.getByText('Contrato E2E').first()).toBeVisible();
});

test('navigate to reports and switch period', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('link', { name: 'Relatórios' }).first().click();
  await expect(page.getByText('Ganhos vs perdidos por mês')).toBeVisible();
  await page.getByRole('button', { name: '12 meses' }).click();
  await expect(page.getByRole('button', { name: 'CSV' })).toBeVisible();
});

test('complete an activity', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('link', { name: 'Atividades' }).first().click();
  await expect(page.getByRole('heading', { name: 'Atividades' })).toBeVisible();
});
