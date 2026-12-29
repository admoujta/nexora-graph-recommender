import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { adminLogin, hasAdmin } from './auth'

test('favorites survive reload, respect product IDs and can be removed', async ({ page }) => {
  await page.goto('/products/P0001')
  await page.locator('.store-product-info .favorite-button').click()
  await page.locator('header .favorite-link').click()
  await page.reload()
  await expect(page.locator('.store-product-card')).toHaveCount(1)
  await expect(page.locator('.store-product-name')).toHaveAttribute('href', '/products/P0001')
  await page.getByRole('button', { name: /Remove Lenovo/ }).click()
  await expect(page.getByText('No favorites yet')).toBeVisible()
})

test('manage custom categories and brands with validated forms and confirmation', async ({ page }) => {
  test.skip(!hasAdmin, 'Administrator required')
  await adminLogin(page, '/admin/store/categories')
  const dialog = page.getByRole('dialog')
  const save = dialog.getByRole('button', { name: 'Save' })
  const name = 'Studio ' + Date.now()
  await page.getByRole('button', { name: 'Add category' }).click()
  await save.click()
  await expect(dialog.getByLabel('English name')).toBeFocused()
  await dialog.getByLabel('English name').fill(name)
  await dialog.getByLabel('French name').fill('Atelier ' + name)
  await save.click()
  await expect(dialog).toBeHidden()
  await page.getByLabel('Search categories').fill(name)
  await page.getByRole('row').filter({ hasText: name }).getByRole('button', { name: 'Edit category' }).click()
  await dialog.getByLabel('English name').fill(name + ' Pro')
  await save.click()
  await expect(page.locator('tbody')).toContainText(name + ' Pro')
  for (const resource of ['categories', 'brands']) {
    if (resource === 'brands') {
      await page.goto('/admin/store/brands')
      await page.getByRole('button', { name: 'Add brand' }).click()
      await dialog.getByLabel('Brand name').fill(name)
      await dialog.getByLabel('English description').fill('Studio products')
      await dialog.getByLabel('French description').fill('Produits studio')
      await save.click()
      await expect(dialog).toBeHidden()
      await page.getByLabel('Search brands').fill(name)
    }
    await page.locator('tbody').getByRole('button', { name: 'Delete' }).click()
    await dialog.getByRole('button', { name: 'Cancel' }).click()
    await page.locator('tbody').getByRole('button', { name: 'Delete' }).click()
    await dialog.getByRole('button', { name: 'Delete' }).click()
    await expect(page.getByText('No ' + resource + ' found')).toBeVisible()
  }
})

test('admin creates, archives and filters a shopper without changing sessions', async ({ page }) => {
  test.skip(!hasAdmin, 'Administrator required')
  await adminLogin(page, '/admin/store/customers')
  await page.getByRole('button', { name: 'Add shopper' }).click()
  const email = crypto.randomUUID() + '@example.test'
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Name', { exact: true }).fill('Example shopper')
  await dialog.getByLabel('Email').fill(email)
  await dialog.getByLabel('Password').fill(crypto.randomUUID())
  await dialog.getByRole('button', { name: 'Save' }).click()
  await expect(dialog).toBeHidden()
  const filtered = page.waitForResponse((response) => new URL(response.url()).searchParams.get('q') === email)
  await page.getByLabel('Search shopper accounts').fill(email)
  await filtered
  const row = page.getByRole('row').filter({ hasText: email })
  await row.getByRole('checkbox').uncheck()
  page.once('dialog', (dialog) => dialog.accept())
  const archived = page.waitForResponse((response) => response.request().method() === 'PATCH' && response.url().includes('/admin/customers/'))
  await row.getByRole('button', { name: 'Save' }).click()
  expect((await archived).ok()).toBeTruthy()
  await page.getByRole('combobox', { name: 'Status', exact: true }).selectOption('archived')
  await expect(row).toBeVisible()
  await expect(row.getByRole('checkbox')).not.toBeChecked()
})

test('WCAG A/AA checks on rendered storefront and admin views', async ({ page }) => {
  test.setTimeout(120000)
  const views = ['/', '/products', '/products/P0001', '/brands/lenovo', '/favorites', '/sign-in']
  if (hasAdmin) views.push('/admin', '/admin/store/products', '/admin/algorithms', '/admin/graph', '/admin/recommendations', '/admin/performance', '/admin/analytics', '/admin/store/categories', '/admin/settings')
  for (const path of views) {
    if (path === '/admin') await adminLogin(page)
    else await page.goto(path)
    await expect(page.locator('h1').first()).toBeVisible()
    await page.waitForLoadState('networkidle')
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect.soft(result.violations.map((v) => [v.id, v.nodes.map((node) => node.html.slice(0, 135)), v.nodes[0].failureSummary]), path).toEqual([])
  }
})

test('French dark views fit narrow phones and tablets', async ({ page }) => {
  test.setTimeout(90000)
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.addInitScript(() => localStorage.setItem('smartcommerce-language', 'fr'))
  for (const width of [320, 768, 820]) {
    await page.setViewportSize({ width, height: 950 })
    for (const path of ['/', '/products', '/products/P0001', '/brands', '/for-you', '/favorites', '/cart', '/sign-in']) {
      await page.goto(path)
      await expect(page.locator('h1')).toBeVisible()
      await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
      await expect(page.locator('html')).toHaveClass('dark')
      await page.evaluate(() => document.fonts.ready)
      expect.soft(await page.evaluate(() => document.documentElement.scrollWidth), path + ' ' + width).toBe(width)
    }
  }
})

test('signed-in French mobile checkout, order history and moderation', async ({ page }) => {
  test.skip(!hasAdmin, 'Administrator required')
  test.setTimeout(90000)
  await page.setViewportSize({ width: 360, height: 844 })
  await page.emulateMedia({ colorScheme: 'dark' })
  const marker = crypto.randomUUID()
  const created = await page.request.post('/api/auth/register', {
    headers: { 'X-SmartCommerce-Action': '1' },
    data: { email: marker + '@example.test', password: crypto.randomUUID(), name: 'Mobile Test' },
  })
  expect(created.status()).toBe(201)
  await page.goto('/products/P0001')
  await page.getByRole('combobox', { name: 'Language' }).selectOption('fr')
  await page.locator('.store-product-info .store-add button').click()
  await expect(page.locator('.store-product-info .store-add a')).toBeVisible()
  for (const path of ['/cart', '/checkout', '/account']) {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    await expect(page.locator('h1')).toBeVisible()
    expect.soft(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(360)
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect.soft(result.violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]), path).toEqual([])
    if (path === '/checkout') {
      await page.locator('[autocomplete="street-address"]').fill('12 rue Exemple')
      await page.locator('[autocomplete="address-level2"]').fill('Rabat')
      await page.locator('.store-checkout-form button[type=submit]').click()
      await expect(page.locator('.receipt-notice')).toBeVisible()
      expect.soft(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
    }
  }
  await page.goto('/products/P0001')
  await page.locator('.store-review-editor summary').click()
  await page.locator('.store-review-editor textarea').fill(marker)
  await page.locator('.store-review-editor button').click()
  await expect(page.getByText(marker)).toBeVisible()
  await page.getByRole('combobox', { name: 'Langue', exact: true }).selectOption('en')
  await adminLogin(page, '/admin/reviews')
  await page.getByLabel('Search reviews').fill(marker)
  const row = page.getByRole('row').filter({ hasText: marker })
  await row.getByRole('button', { name: 'Delete' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByText('No matching reviews')).toBeVisible()
})

test('French administration stays within the mobile viewport', async ({ page }) => {
  test.skip(!hasAdmin, 'Administrator required')
  test.setTimeout(90000)
  await adminLogin(page)
  await page.setViewportSize({ width: 360, height: 844 })
  await page.getByRole('combobox', { name: 'Language' }).selectOption('fr')
  for (const path of ['', '/store/brands', '/store/categories', '/store/products', '/store/products/new', '/store/customers',
    '/store/orders', '/reviews', '/graph', '/recommendations', '/analytics', '/performance', '/system', '/settings']) {
    await page.goto('/admin' + path)
    await expect(page.locator('h1')).toBeVisible()
    await page.waitForLoadState('networkidle')
    expect.soft(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(360)
    await expect(page.locator('main [role=alert]')).toHaveCount(0)
  }
})
