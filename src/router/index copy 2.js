import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { isAdmin,appMode } from '../config'

export const homeByRole = { admin: 'home', client: 'main' }

const routes = 
[
  { path: '/login', name: 'login', component: () => import('../views/Login.vue') },
  {
    path: '/',
    component: () => import('../layouts/RoleLayout.vue'),
    redirect: () => ({ name: homeByRole[useAuthStore().viewMode] }),
    children: [
      // admin only
      { path: 'home',     name: 'home',       component: () => import('../views/Home.vue'),       meta: { title: 'Home',roles: ['admin'] } },
      { path: 'orders',   name: 'orders',     component: () => import('../views/Orders.vue'),     meta: { title: 'Orders',roles: ['admin'] } },
      { path: 'timeline', name: 'timeline',   component: () => import('../views/Timeline.vue'),   meta: { title: 'Timeline',roles: ['admin'] } },
      { path: 'users',    name: 'users',      component: () => import('../views/Users.vue'),      meta: { title: 'Users' ,roles: ['admin']} },
      { path: 'mcenters', name: 'mcenters',   component: () => import('../views/Mcenters.vue'),   meta: { title: 'Mcenters',roles: ['admin'] } },
      { path: 'countries',name: 'countries',  component: () => import('../views/Countries.vue'),  meta: { title: 'Countries',roles: ['admin'] } },
      { path: 'reports',  name: 'reports',    component: () => import('../views/Reports.vue'),    meta: { title: 'Reports',roles: ['admin'] } },
      { path: 'settings', name: 'settings',   component: () => import('../views/Settings.vue'),   meta: { title: 'Settings' ,roles: ['admin']} },

      // CLIENT only
      { path: 'main',     name: 'main',       component: () => import('../views/client/ClientMain.vue'),  meta: { title: 'main',roles: ['client'] } }
      //{ path: 'order',     name: 'order',       component: () => import('../views/client/ClientOrder.vue'),  meta: { title: 'main',roles: ['client'] } },
      //{ path: 'order',     name: 'order',       component: () => import('../views/client/ClientOrder.vue'),  meta: { title: 'main',roles: ['client'] } }
    ]
  },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('../views/NotFound.vue') }  
]

const router = createRouter({
  history: createWebHistory('/'),
  routes,
})

let restored = false
router.beforeEach(async (to) => {
  console.log('viewMode:', auth.viewMode)

  const auth = useAuthStore()

  // On page load/refresh, restore the session once before deciding anything
  if (!restored) {
    restored = true
    ////await auth.restore()////////////////////////////////////////////////////////// CHECK IMPLIMENTATION
  }

  if (to.name === 'login') {
    return auth.isAuthenticated ? { name: homeByRole[auth.viewMode] } : true
  }
  if (!auth.isAuthenticated) return { name: 'login' }

  const allowed = to.meta.roles
  if (allowed && !allowed.includes(auth.viewMode)) {
    return { name: homeByRole[auth.viewMode] } // wrong role: send them to their own home
  }
  return true
})


export default router
