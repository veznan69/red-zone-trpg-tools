import { expect, test } from '@playwright/test'

test('局域网房间页在网页端显示离线状态', async ({ page }) => {
  await page.goto('/#/room')
  await expect(page.getByRole('heading', { name: '局域网跑团房间' })).toBeVisible()
  await expect(page.getByText('离线单机')).toBeVisible()
  await expect(page.getByRole('button', { name: /开启房间/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /加入房间/ })).toBeVisible()
})

test('网页端点击开房给出安卓提示', async ({ page }) => {
  await page.goto('/#/room')
  await page.getByRole('button', { name: /开启房间/ }).click()
  await expect(page.getByText(/开房功能需要安卓 App/)).toBeVisible()
})
