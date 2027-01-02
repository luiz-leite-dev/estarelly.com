import { expect, test } from '@playwright/test'

test('rota /links responde 200 e expõe metadados da marca', async ({ page, request }) => {
  const response = await request.get('/links')
  expect(response.status()).toBe(200)

  await page.goto('/links')

  await expect(page).toHaveTitle(/Links \| Estarelly/i)
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Estarelly/i)
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Estarelly/i)
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
    'content',
    /Estarelly/i,
  )
})

test.describe('layout móvel da página /links', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('exibe somente os três botões na ordem, com toque acessível e sem rolagem horizontal', async ({
    page,
  }) => {
    await page.goto('/links')

    await expect(page.getByRole('heading', { level: 1, name: /Estarelly/i })).toBeVisible()

    const links = page.locator('main a')
    await expect(links).toHaveCount(3)

    const expected = [
      { name: /Loja/i, href: '/produtos', external: false },
      { name: /Instagram/i, href: 'https://www.instagram.com/estarellybyclau', external: true },
      { name: /WhatsApp/i, href: 'https://wa.me/5541991479258', external: true },
    ]

    for (const [index, item] of expected.entries()) {
      const link = links.nth(index)
      await expect(link).toBeVisible()
      await expect(link).toHaveAccessibleName(item.name)
      await expect(link).toHaveAttribute('href', item.href)

      if (item.external) {
        await expect(link).toHaveAttribute('target', '_blank')
        await expect(link).toHaveAttribute('rel', /noopener/)
        await expect(link).toHaveAttribute('rel', /noreferrer/)
      }

      const box = await link.boundingBox()
      expect(box).not.toBeNull()
      expect(box!.height).toBeGreaterThanOrEqual(44)
      expect(box!.width).toBeGreaterThanOrEqual(44)
    }

    const overflow390 = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    )
    expect(overflow390).toBe(false)

    await page.setViewportSize({ width: 320, height: 568 })
    const overflow320 = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    )
    expect(overflow320).toBe(false)
  })
})
