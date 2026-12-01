const { expect, test } = require('playwright/test')

test('局域网房间页在网页端显示离线状态', async ({ page }) => {
  await page.goto('/#/room')
  await expect(page.getByRole('heading', { name: '局域网跑团房间' })).toBeVisible()
  await expect(page.getByText('离线单机')).toBeVisible()
  await expect(page.getByRole('button', { name: /开启房间/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /加入房间/ })).toBeVisible()
})

test('网页端开房失败时提示启动 Node 主机', async ({ page }) => {
  await page.goto('/#/room')
  await page.getByRole('button', { name: /开启房间/ }).click()
  await expect(page.getByText(/npm run dev:host|安卓 App 开房/)).toBeVisible()
})
