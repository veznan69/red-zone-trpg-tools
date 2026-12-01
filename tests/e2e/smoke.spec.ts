import { expect, test } from '@playwright/test'

test('首页可进入主持人工作台并切换地图', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: '红区终端' })).toBeVisible()
  await page.getByRole('button', { name: /进入主持人终端/ }).click()
  await expect(page.getByRole('heading', { name: '主持人工作台' })).toBeVisible()
  await page.getByRole('button', { name: /打开地图工作台/ }).click()
  await expect(page.getByRole('heading', { name: '地图工作台' })).toBeVisible()
})

test('玩家可查看角色卡与检定工具', async ({ page }) => {
  await page.goto('/#/player')
  await expect(page.getByRole('heading', { name: '玩家工作台' })).toBeVisible()
  await page.getByRole('button', { name: '检定', exact: true }).click()
  await expect(page.getByRole('button', { name: /执行技能检定/ })).toBeVisible()
})
