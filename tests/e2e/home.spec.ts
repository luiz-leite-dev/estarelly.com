import { expect, test } from '@playwright/test'

test('a home apresenta o título principal', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { name: /uma história para vestir/i })).toBeVisible()
})

test.describe('navegação móvel', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('abre o menu, navega para uma seção e fecha', async ({ page }) => {
    await page.goto('/')

    const menuButton = page.getByRole('button', { name: /menu/i })
    const navigation = page.getByRole('navigation', { name: 'Navegação principal' })

    await expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    await menuButton.click()
    await expect(navigation).toBeVisible()
    await expect(menuButton).toHaveAttribute('aria-expanded', 'true')

    await navigation.getByRole('link', { name: 'Coleções' }).click()

    await expect(page).toHaveURL(/#colecoes$/)
    await expect
      .poll(() =>
        page.locator('#colecoes').evaluate((section) => section.getBoundingClientRect().top),
      )
      .toBeLessThan(1)
    await expect(menuButton).toHaveAttribute('aria-expanded', 'false')

    const backToTop = page.getByRole('link', { name: 'Voltar ao topo da página' })
    await expect(backToTop).toBeVisible()
    await backToTop.click()
    await expect(page).toHaveURL(/#inicio$/)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
    await expect(backToTop).toBeHidden()
  })
})
