import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './style.css'
import { useAuthStore } from '@/stores/auth'

// const app = createApp(App)
// app.use(createPinia())
// const authStore = useAuthStore()
// authStore.initAuth()
// app.use(router)
// app.mount('#app')

async function bootstrap() {
  const app = createApp(App)
  const pinia = createPinia()
  app.use(pinia)

  // Must finish before the router is installed, so guards see the restored user
  await useAuthStore(pinia).initAuth()

  app.use(router)
  app.mount('#app')
}

bootstrap()