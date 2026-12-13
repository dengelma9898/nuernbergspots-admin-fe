import { test, expect } from '@playwright/test';

import { getE2EAdminCredentials } from './helpers/credentials';
import { loginAsAdmin } from './helpers/login';

test('Kids-Spots: eigene Route mit Liste und Anlegen-Formular (Kids-Profil)', async ({ page }) => {
  const creds = getE2EAdminCredentials();
  test.skip(!creds, 'E2E_ADMIN_EMAIL und E2E_ADMIN_PASSWORD müssen gesetzt sein');

  await loginAsAdmin(page, creds);

  await page.goto('/kids-spots');
  await expect(page.getByRole('heading', { name: 'Kids-Spots', exact: true })).toBeVisible({
    timeout: 30_000,
  });

  // Liste: entweder Kids-Spots, Empty-State oder Fehlerhinweis – nie eine leere Seite
  const emptyState = page.getByText('Keine Kids-Spots', { exact: true });
  const kidsBadge = page.getByText('Kids-Spot', { exact: true }).first();
  const loadError = page.getByText('Kids-Spots konnten nicht geladen werden');
  await expect(emptyState.or(kidsBadge).or(loadError).first()).toBeVisible({ timeout: 30_000 });

  // Anlegen-Formular enthält die Kids-Karte und das Website-Feld
  await page.getByRole('button', { name: /Neuer Kids-Spot/ }).click();
  await expect(page).toHaveURL(/\/kids-spots\/new/);
  await expect(page.getByRole('heading', { name: 'Neuer Kids-Spot' })).toBeVisible();
  await expect(page.getByText('Standorttyp')).toBeVisible();
  await expect(page.getByLabel('Kleinkind (0–5 Jahre)')).toBeVisible();
  await expect(page.getByLabel('Schulkind (ab 6 Jahren)')).toBeVisible();
  await expect(page.getByLabel('Kostenlos')).toBeVisible();
  await expect(page.getByLabel('Schlechtwetter-Tipp')).toBeVisible();
  await expect(page.getByLabel('Website-URL')).toBeVisible();
  // Beim Anlegen ist das Profil Pflicht: kein Aktivierungs-Schalter
  await expect(page.getByLabel('Als Kids-Spot führen')).toHaveCount(0);

  // Ausstattung: feste Tags, per Klick an- und abwählbar
  const tag = page.getByText('Stufenloser Zugang', { exact: true });
  await expect(tag).toBeVisible();
  await tag.click();
  await tag.click();

  // Zurück zur Kids-Liste (nicht zur normalen Spot-Liste)
  await page.getByRole('button', { name: 'Zurück zur Liste' }).click();
  await expect(page).toHaveURL(/\/kids-spots$/);
});

test('Kids-Spots: normales Spot-Formular enthält keine Kids-Pflege', async ({ page }) => {
  const creds = getE2EAdminCredentials();
  test.skip(!creds, 'E2E_ADMIN_EMAIL und E2E_ADMIN_PASSWORD müssen gesetzt sein');

  await loginAsAdmin(page, creds);

  await page.goto('/curated-spots/new');
  await expect(page.getByRole('heading', { name: 'Neuer kuratierter Spot' })).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByLabel('Kleinkind (0–5 Jahre)')).toHaveCount(0);
  await expect(page.getByLabel('Website-URL')).toHaveCount(0);
});
