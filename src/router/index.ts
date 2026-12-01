import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import GMView from '../views/GMView.vue'
import PlayerView from '../views/PlayerView.vue'
import MapView from '../views/MapView.vue'
import SettingsView from '../views/SettingsView.vue'
import RoomView from '../views/RoomView.vue'
import CodexView from '../views/CodexView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: '红区终端' } },
    { path: '/gm', name: 'gm', component: GMView, meta: { title: '主持人工作台' } },
    { path: '/player', name: 'player', component: PlayerView, meta: { title: '玩家工作台' } },
    { path: '/map', name: 'map', component: MapView, meta: { title: '地图工作台' } },
    { path: '/settings', name: 'settings', component: SettingsView, meta: { title: '规则与同步' } },
    { path: '/room', name: 'room', component: RoomView, meta: { title: '局域网房间' } },
    { path: '/codex', name: 'codex', component: CodexView, meta: { title: '图鉴与模板' } },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router
