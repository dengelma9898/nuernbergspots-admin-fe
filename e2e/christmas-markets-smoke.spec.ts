import { test, expect } from '@playwright/test';

import { getE2EAdminCredentials } from './helpers/credentials';
import { loginAsAdmin } from './helpers/login';

test('Weihnachtsmärkte: Liste und Anlegen-Formular sind erreichbar', async ({ page }) => {
  const creds = getE2EAdminCredentials();
  test.skip(!creds, 'E2E_ADMIN_EMAIL und E2E_ADMIN_PASSWORD müssen gesetzt sein');

  await loginAsAdmin(page, creds);

  await page.goto('/christmas-markets');
  await expect(page.getByRole('heading', { name: 'Weihnachtsmärkte', exact: true })).toBeVisible({
    timeout: 30_000,
  });

  // Liste: entweder Märkte, Empty-State oder Fehlerhinweis – nie eine leere Seite
  const emptyState = page.getByText('Keine Weihnachtsmärkte', { exact: true });
  const loadError = page.getByText('Weihnachtsmärkte konnten nicht geladen werden');
  const createButton = page.getByRole('button', { name: /Neuer Weihnachtsmarkt/ });
  await expect(emptyState.or(loadError).or(createButton).first()).toBeVisible({ timeout: 30_000 });

  await createButton.click();
  await expect(page).toHaveURL(/\/christmas-markets\/new/);
  await expect(page.getByRole('heading', { name: 'Neuer Weihnachtsmarkt' })).toBeVisible();
  await expect(page.getByLabel('Name *')).toBeVisible();
  await expect(page.getByLabel('Stadt *')).toBeVisible();
  await expect(page.getByLabel('Ort/Platz *')).toBeVisible();
  await expect(page.getByLabel('Zeitraum-Label *')).toBeVisible();
  await expect(page.getByLabel('Öffnungszeiten-Label *')).toBeVisible();
  await expect(page.getByLabel('Startdatum')).toBeVisible();
  await expect(page.getByLabel('Enddatum')).toBeVisible();
  await expect(page.getByLabel('Latitude *')).toBeVisible();
  await expect(page.getByLabel('Longitude *')).toBeVisible();
  await expect(page.getByLabel('Bild-URL')).toBeVisible();
  await expect(page.getByLabel('Highlights')).toBeVisible();

  await page.getByRole('button', { name: 'Zurück zur Liste' }).click();
  await expect(page).toHaveURL(/\/christmas-markets$/);
});

test('Weihnachtsmärkte: Feature-Schalter auf der Feature-Flags-Seite', async ({ page }) => {
  const creds = getE2EAdminCredentials();
  test.skip(!creds, 'E2E_ADMIN_EMAIL und E2E_ADMIN_PASSWORD müssen gesetzt sein');

  await loginAsAdmin(page, creds);

  await page.goto('/feature-flags');
  const main = page.getByRole('main', { name: 'Seiteninhalt' });
  await expect(main.getByText('Weihnachtsmärkte', { exact: true })).toBeVisible({
    timeout: 30_000,
  });
  await expect(main.getByText('Steuert Hero und Bereich im Entdecken-Hub der App')).toBeVisible();
  await expect(
    main.getByRole('switch', { name: 'Weihnachtsmärkte in der App anzeigen' })
  ).toBeVisible();
});
