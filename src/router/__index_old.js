import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import AdminLayout from '../layouts/AdminLayout.vue'
import { isAdmin } from '../config'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/Login.vue'),
  },
  {
    path: '/',
    component: AdminLayout,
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

const router = createRouter({
  history: createWebHistory('/admin2/'),
  routes,
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.name !== 'login' && !auth.isAuthenticated) {
    return { name: 'login' }
  }
  if (to.name === 'login' && auth.isAuthenticated) {
    return { name: 'orders' }
  }
  return true
})

export default router
