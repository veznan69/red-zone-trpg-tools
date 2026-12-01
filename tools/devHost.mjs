import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { WebSocketServer } from 'ws'

const HTTP_PORT = Number(process.env.DEV_HOST_HTTP_PORT || 8787)
const WS_PORT = Number(process.env.DEV_HOST_WS_PORT || 8788)
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.wasm': 'application/wasm',
}

function localAddress() {
  const interfaces = Object.values(os.networkInterfaces()).flat()
  const address = interfaces.find((item) => item && !item.internal && item.family === 'IPv4')
  return address ? address.address : '127.0.0.1'
}

const server = http.createServer((request, response) => {
  const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`)
  let pathname = url.pathname
  if (pathname.startsWith('/pt/')) pathname = pathname.slice(3)
  else if (pathname === '/pt') pathname = '/'
  const relative = pathname === '/' ? 'index.html' : pathname.slice(1)
  const file = path.join(DIST, relative)
  if (!file.startsWith(DIST)) {
    response.writeHead(403)
    response.end('Forbidden')
    return
  }
  fs.readFile(file, (error, data) => {
    if (error) {
      fs.readFile(path.join(DIST, 'index.html'), (fallbackError, fallbackData) => {
        if (fallbackError) {
          response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
          response.end('请先运行 npm run build 生成 dist 目录')
          return
        }
        response.writeHead(200, { 'Content-Type': MIME['.html'] })
        response.end(fallbackData)
      })
      return
    }
    response.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' })
    response.end(data)
  })
})

server.listen(HTTP_PORT, '0.0.0.0', () => {
  console.log(`[dev-host] 静态站点 http://${localAddress()}:${HTTP_PORT}`)
})

const wss = new WebSocketServer({ port: WS_PORT, host: '0.0.0.0' })
const authenticated = new Set()
const hostClients = new Set()
let snapshot = {}
let pin = process.env.DEV_HOST_PIN || '2468'

function send(socket, message) {
  if (socket.readyState === 1) socket.send(message)
}

function broadcast(message) {
  for (const client of authenticated) send(client, message)
}

wss.on('connection', (socket, request) => {
  const remote = request.socket.remoteAddress || ''
  console.log(`[dev-host] 连接 ${remote}`)

  socket.on('message', (data) => {
    let message
    try {
      message = JSON.parse(String(data))
    } catch {
      send(socket, JSON.stringify({ type: 'error', version: 1, message: '消息解析失败' }))
      return
    }
    if (message.type !== 'hello' && !authenticated.has(socket)) return
    if (message.type === 'hello') {
      if (message.pin !== pin) {
        send(socket, JSON.stringify({ type: 'error', version: 1, message: '房间 PIN 不正确' }))
        return
      }
      authenticated.add(socket)
      if (message.role === 'gm') hostClients.add(socket)
      send(socket, JSON.stringify({ type: 'welcome', version: 1, role: message.role, snapshot }))
      return
    }
    if (!authenticated.has(socket)) return
    if (message.type === 'snapshot') {
      if (!hostClients.has(socket)) return
      snapshot = message.snapshot || {}
      broadcast(JSON.stringify(message))
      return
    }
    if (message.type === 'op' || message.type === 'requestSnapshot') {
      broadcast(JSON.stringify(message))
    }
  })

  socket.on('close', () => {
    authenticated.delete(socket)
    hostClients.delete(socket)
    console.log('[dev-host] 断开连接')
  })
  socket.on('error', (error) => {
    console.error('[dev-host] 连接异常', error)
  })
})

wss.on('listening', () => {
  console.log(`[dev-host] WebSocket 服务 ws://${localAddress()}:${WS_PORT}`)
  console.log(`[dev-host] 房间 PIN：${pin}（可用 DEV_HOST_PIN 环境变量覆盖）`)
})

function shutdown() {
  wss.close()
  server.close()
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
