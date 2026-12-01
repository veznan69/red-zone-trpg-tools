const { expect, test } = require('playwright/test')

test('图鉴显示来源标注与自定义数据入口', async ({ page }) => {
  await page.goto('/#/codex')
  await expect(page.getByRole('heading', { name: '图鉴与模板' })).toBeVisible()
  await expect(page.getByText(/规则书预览版 p\.74/).first()).toBeVisible()
  await expect(page.getByRole('button', { name: /自定义/ })).toBeVisible()

  await page.getByRole('button', { name: /敌人/ }).click()
  await expect(page.getByText('赛博精神病')).toBeVisible()
  await expect(page.getByText(/重伤 28/)).toBeVisible()
})

test('房间页显示 NSD 说明，开房后显示二维码入口', async ({ page }) => {
  await page.goto('/#/room')
  await expect(page.getByRole('button', { name: /开启房间/ })).toBeVisible()
  await expect(page.getByText(/浏览器不能直接扫描 NSD 服务/)).toBeVisible()

  await page.getByRole('button', { name: /开启房间/ }).click()
  await expect(page.getByText(/二维码只包含局域网地址，不含 PIN/)).toBeVisible()
  await expect(page.getByText(/加入链接（含 PIN，勿公开）/)).toBeVisible()
})
