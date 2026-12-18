import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from '../components/AppLayout.vue'
import { useAuthStore } from '../store/auth'
import LandingView from '../views/LandingView.vue'
import LoginView from '../views/auth/LoginView.vue'
import RegisterView from '../views/auth/RegisterView.vue'
import NotFoundView from '../views/NotFoundView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to) {
    if (to.hash) return { el: to.hash, top: 72 }
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'landing',
      component: LandingView,
      meta: { title: 'Nexora — Platform SaaS untuk Bisnis' }
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { title: 'Masuk — Nexora' }
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
      meta: { title: 'Daftar Gratis — Nexora' }
    },
    {
      path: '/app',
      component: AppLayout,
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'app-dashboard',
          component: () => import('../views/app/DashboardView.vue'),
          meta: { title: 'Dashboard' }
        },
        {
          path: 'products',
          name: 'app-products',
          component: () => import('../views/app/ProductsView.vue'),
          meta: { title: 'Produk' }
        },
        {
          path: 'customers',
          name: 'app-customers',
          component: () => import('../views/app/CustomersView.vue'),
          meta: { title: 'Pelanggan' }
        },
        {
          path: 'orders',
          name: 'app-orders',
          component: () => import('../views/app/OrdersView.vue'),
          meta: { title: 'Pesanan' }
        },
        {
          path: 'billing',
          name: 'app-billing',
          component: () => import('../views/app/BillingView.vue'),
          meta: { title: 'Billing & Langganan' }
        },
        {
          path: 'team',
          name: 'app-team',
          component: () => import('../views/app/TeamView.vue'),
          meta: { title: 'Tim Workspace' }
        },
        {
          path: 'settings',
          name: 'app-settings',
          component: () => import('../views/app/SettingsView.vue'),
          meta: { title: 'Pengaturan' }
        }
      ]
    },
    // Redirect kompatibilitas dari route aplikasi demo lama
    { path: '/dashboard', redirect: '/app' },
    { path: '/products', redirect: '/app/products' },
    { path: '/about', redirect: '/' },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundView,
      meta: { title: '404 — Nexora' }
    }
  ]
})

router.beforeEach((to) => {
  const authStore = useAuthStore()
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)

  if (requiresAuth && !authStore.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if ((to.name === 'login' || to.name === 'register') && authStore.isAuthenticated) {
    return { name: 'app-dashboard' }
  }
  return true
})

router.afterEach((to) => {
  const title = typeof to.meta.title === 'string' ? to.meta.title : 'Nexora — Platform SaaS untuk Bisnis'
  document.title = title.includes('Nexora') ? title : `${title} — Nexora`
})

export default router
