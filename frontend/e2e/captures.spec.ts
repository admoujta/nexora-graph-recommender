import { test, expect } from '@playwright/test'

// Only the disposable test workspace provisions these two synthetic users.
if (process.env.NEXORA_CAPTURES === '1' && process.env.PLAYWRIGHT_CUSTOMER_EMAIL === 'customer@example.test') {
  test('capture the defense walkthrough', async ({ page }) => {
    test.setTimeout(120000)
    const desktop = { width: 1440, height: 1020 }
    await page.setViewportSize(desktop)
    await page.addInitScript(() => localStorage.setItem('smartcommerce-language', 'fr'))
    async function capture(path: string, name: string, ready: string) {
      await page.goto(path)
      await expect(page.locator(ready).first()).toBeVisible()
      await page.waitForLoadState('networkidle')
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({ path: '../docs/assets/' + name + '.jpg', quality: 88, animations: 'disabled', fullPage: ['projection', 'graph', 'algorithms', 'analytics', 'mongo'].includes(name) })
    }
    const post = async (path: string, data: object) => {
      const response = await page.request.post('/api/' + path, { data, headers: { 'X-SmartCommerce-Action': '1' } })
      expect(response.ok()).toBeTruthy()
      return response.json()
    }
    const login = (role: string) => post('auth/login', {
      email: process.env['PLAYWRIGHT_' + role + '_EMAIL'], password: process.env['PLAYWRIGHT_' + role + '_PASSWORD'],
    })
    await capture('/', 'storefront', '.store-product-card')
    await page.setViewportSize({ width: 390, height: 900 })
    await page.emulateMedia({ colorScheme: 'dark' })
    await capture('/', 'storefront-mobile', '.store-product-card')
    await page.setViewportSize(desktop)
    await page.emulateMedia({ colorScheme: 'light' })
    await capture('/products/P0001', 'product-fr', '.gallery')
    await login('CUSTOMER')
    await capture('/for-you', 'picks', '.recommend-why')
    for (const id of ['P0001', 'P0004']) {
      await page.goto('/products/' + id)
      await page.locator('.store-product-info .store-add button').click()
      await expect(page.locator('.store-product-info .store-add a')).toBeVisible()
    }
    await page.goto('/checkout')
    await page.locator('input[autocomplete="street-address"]').fill('12 rue Exemple')
    await page.locator('input[autocomplete="address-level2"]').fill('Rabat')
    await expect(page.locator('.checkout-lines li')).toHaveCount(2)
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: '../docs/assets/checkout.jpg', quality: 88 })
    await page.locator('.store-checkout-form button[type=submit]').click()
    await expect(page.locator('.receipt-notice')).toBeVisible()
    const orderId = new URL(page.url()).pathname.split('/').pop()
    await capture('/account/orders/' + orderId, 'receipt', '.receipt-notice')
    await login('ADMIN')
    await capture('/admin', 'overview', '.executive-metrics')
    await capture('/admin/analytics', 'analytics', '.revenue-chart')
    await capture('/admin/store/products', 'inventory', 'tbody tr')
    await page.goto('/admin/store/categories')
    await page.getByRole('button', { name: 'Ajouter une catégorie' }).click()
    await page.locator('[name=name]').fill('Studio equipment')
    await page.locator('[name=name_fr]').fill('Matériel de studio')
    await page.screenshot({ path: '../docs/assets/category.jpg', quality: 88, animations: 'disabled' })
    await capture('/admin/store/orders/' + orderId, 'projection', '.graph-canvas canvas')
    await page.emulateMedia({ colorScheme: 'dark' })
    await capture('/admin/graph?kind=Customer&id=C0001', 'graph', '.graph-canvas canvas')
    await page.emulateMedia({ colorScheme: 'light' })
    await capture('/admin/recommendations?customer=C0001&algorithm=hybrid', 'recommendations', '.recommendation-list')
    await capture('/admin/algorithms', 'algorithms', 'tbody tr')
    await capture('/admin/performance', 'mongo', '.benchmark-comparison')
    await page.getByRole('button', { name: 'Neo4j', exact: true }).click()
    await expect(page.getByText('NodeIndexSeek', { exact: true }).first()).toBeVisible()
    await page.screenshot({ path: '../docs/assets/neo4j.jpg', quality: 88, fullPage: true })
  })
}
