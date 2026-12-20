import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
//import AdminLayout from '../layouts/AdminLayout.vue'
//import ClientLayout from '../layouts/ClientLayout.vue'
import { isAdmin,appMode } from '../config'

const adminRoutes  = [
  //{path: '/login',name: 'login',component: () => import('../views/Login.vue'),},
  {
    path: '/',
    component: () => import('../layouts/AdminLayout.vue'),
    children: [
      { path: '', redirect: '/home' },
      { path: 'home', name: 'home', component: () => import('../views/Home.vue'), meta: { title: 'Home' } },
      { path: 'orders', name: 'orders', component: () => import('../views/Orders.vue'), meta: { title: 'Orders' } },
      { path: 'timeline', name: 'timeline', component: () => import('../views/Timeline.vue'), meta: { title: 'Timeline' } },
      { path: 'users', name: 'users', component: () => import('../views/Users.vue'), meta: { title: 'Users' } },
      { path: 'mcenters', name: 'mcenters', component: () => import('../views/Mcenters.vue'), meta: { title: 'Mcenters' } },
      { path: 'countries', name: 'countries', component: () => import('../views/Countries.vue'), meta: { title: 'Countries' } },
      { path: 'reports', name: 'reports', component: () => import('../views/Reports.vue'), meta: { title: 'Reports' } },
      { path: 'settings', name: 'settings', component: () => import('../views/Settings.vue'), meta: { title: 'Settings' } },
    ],
  },
]

const clientRoutes = [
  //{path: '/login',name: 'login',component: () => import('../views/Login.vue'),},
  {
    path: '/',
    component: () => import('../layouts/ClientLayout.vue'),
    children: [
      { path: '', redirect: '/main' },
      { path: 'main', name: 'main', component: () => import('../views/client/ClientMain.vue'), meta: { title: 'main' } }
    ]
  }
]

const routes = [
  { path: '/login', name: 'login', component: () => import('../views/Login.vue') },
  //isAdmin ? adminRoutes : clientRoutes,
  ...(isAdmin ? adminRoutes : clientRoutes),
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('../views/NotFound.vue') }
]

const router = createRouter({
  history: createWebHistory('/'),
  routes,
})

const homeRouteName = isAdmin ? 'home' : 'main'


router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.name !== 'login' && !auth.isAuthenticated) {return { name: 'login' }}
  if (to.name === 'login' && auth.isAuthenticated) {return { name: homeRouteName }}
  return true
})

export default router
