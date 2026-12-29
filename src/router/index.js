import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

export const homeByRole = { admin: 'home', client: 'main' }

const routes = [
  // Public pages (no auth needed), wrapped in PublicLayout
  {
    path: '/',
    component: () => import('../layouts/PublicLayout.vue'),
    children: [
      { 
        path: 'register',name: 'register', component: () => import('../views/Register.vue'), meta: { title: 'Register', public: true } ,
        beforeEnter: (to) => {
          const { id, t } = to.query
          if (id && t) {
            return { name: 'verify', query: { id, t } }
          }
        }        
      },
      { path: 'verify',       name: 'verify',   component: () => import('../views/client/EmailVerify.vue'), meta: { title: 'Verify', public: true } },      
      { path: 'forgot',     name: 'forgot', component: () => import('../views/Forgot.vue'), meta: { title: 'Forgot', public: true } },
      { path: 'legend',      name: 'legend', component: () => import('../views/Legend.vue'),meta: { title: 'Legend',public: true } },
    ]
  },  
  { path: '/login', name: 'login', component: () => import('../views/Login.vue') },
  {
    path: '/',
    component: () => import('../layouts/RoleLayout.vue'),
    // no redirect here: the guard handles "/"
    children: [
      // admin only
      { path: 'home',      name: 'home',      component: () => import('../views/Home.vue'),      meta: { title: 'Home',      roles: ['admin'] } },
      { path: 'orders',    name: 'orders',    component: () => import('../views/Orders.vue'),    meta: { title: 'Orders',    roles: ['admin'] } },
      { path: 'timeline',  name: 'timeline',  component: () => import('../views/Timeline.vue'),  meta: { title: 'Timeline',  roles: ['admin'] } },
      { path: 'users',     name: 'users',     component: () => import('../views/Users.vue'),     meta: { title: 'Users',     roles: ['admin'] } },
      { path: 'mcenters',  name: 'mcenters',  component: () => import('../views/Mcenters.vue'),  meta: { title: 'Mcenters',  roles: ['admin'] } },
      { path: 'countries', name: 'countries', component: () => import('../views/Countries.vue'), meta: { title: 'Countries', roles: ['admin'] } },
      { path: 'reports',   name: 'reports',   component: () => import('../views/Reports.vue'),   meta: { title: 'Reports',   roles: ['admin'] } },
      { path: 'settings',  name: 'settings',  component: () => import('../views/Settings.vue'),  meta: { title: 'Settings',  roles: ['admin'] } },

      // client only
      { path: 'main', name: 'main', component: () => import('../views/client/ClientMain.vue'), meta: { title: 'Main', roles: ['client'] } },
      { path: 'profile', name: 'profile', component: () => import('../views/client/ClientProfile.vue'), meta: { title: 'Profile', roles: ['client'] } },
      { 
        path: 'order/:id?', 
        name: 'order', 
        props:true,
        component: () => import('../views/client/ClientOrder.vue'), 
        meta: { title: 'Order', roles: ['client'] } },

        

    ],
  },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('../views/NotFound.vue') },
]

const router = createRouter({
  history: createWebHistory('/'),
  routes,
})

router.beforeEach((to) => {
  const auth = useAuthStore()                 // declare first
  const home = homeByRole[auth.viewMode]      // undefined if viewMode isn't 'admin' or 'client'

  // public page: let anyone through
  if (to.name === 'register') return true
  if (to.name === 'forgot') return true
  if (to.name === 'legend') return true
  if (to.name === 'verify') return true

  //alert(auth.viewMode)
  if (to.name === 'login') {
    return auth.isAuthenticated && home ? { name: home } : true
  }
  if (!auth.isAuthenticated) return { name: 'login' }

  // Logged in but viewMode isn't recognized: go to login instead of looping
  if (!home) return { name: 'login' }

  // The bare "/" path goes to this user's home
  if (to.path === '/') return { name: home }

  const allowed = to.meta.roles
  if (allowed && !allowed.includes(auth.viewMode)) {
    return { name: home } // wrong role: send them to their own home
  }
  return true
})

export default router