import { createRouter, createWebHistory } from 'vue-router'
import { applyRouteMeta } from '@/composables/usePageMeta'
import { loadAdminSession } from '@/lib/admin'
import AdminLayout from '@/layouts/AdminLayout.vue'
import ApplicationPage from '@/pages/admin/ApplicationPage.vue'
import ApplicationsPage from '@/pages/admin/ApplicationsPage.vue'
import DashboardPage from '@/pages/admin/DashboardPage.vue'
import LoginPage from '@/pages/admin/LoginPage.vue'
import SubscriberPage from '@/pages/admin/SubscriberPage.vue'
import SubscribersPage from '@/pages/admin/SubscribersPage.vue'
import ApplyPage from '@/pages/ApplyPage.vue'
import ApplySuccessPage from '@/pages/ApplySuccessPage.vue'
import HomePage from '@/pages/HomePage.vue'
import JoinPage from '@/pages/JoinPage.vue'
import JoinSuccessPage from '@/pages/JoinSuccessPage.vue'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    description?: string
    admin?: boolean
    guest?: boolean
    noindex?: boolean
  }
}

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }

    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' }
    }

    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomePage,
      meta: {
        title: 'صندوق وادي العجب الخيري - دعم المرضى المحتاجين',
        description:
          'صندوق وادي العجب الخيري يساعد المرضى المحتاجين في تكاليف العلاج والأدوية والعمليات الجراحية',
      },
    },
    {
      path: '/apply',
      name: 'apply',
      component: ApplyPage,
      meta: {
        title: 'طلب مساعدة طبية - صندوق وادي العجب الخيري',
        description:
          'قدم طلبك للحصول على مساعدة طبية من صندوق وادي العجب الخيري. نحن هنا لدعمك في تكاليف العلاج والدواء.',
      },
    },
    {
      path: '/apply/success',
      name: 'apply-success',
      component: ApplySuccessPage,
      meta: {
        title: 'تم استلام الطلب - صندوق وادي العجب الخيري',
        description: 'تم استلام طلب المساعدة الطبية وسيتم التواصل معك قريباً.',
      },
    },
    {
      path: '/join',
      name: 'join',
      component: JoinPage,
      meta: {
        title: 'الانضمام - صندوق وادي العجب الخيري',
        description: 'سجّل اشتراكك الشهري في صندوق وادي العجب الخيري.',
      },
    },
    {
      path: '/join/success',
      name: 'join-success',
      component: JoinSuccessPage,
      meta: {
        title: 'شكراً لك - صندوق وادي العجب الخيري',
        description: 'وصل تسجيلك بنجاح. شكراً لدعمك لصندوق وادي العجب الخيري.',
      },
    },
    {
      path: '/admin/login',
      name: 'admin-login',
      component: LoginPage,
      meta: {
        title: 'دخول الإدارة - صندوق وادي العجب الخيري',
        admin: true,
        guest: true,
        noindex: true,
      },
    },
    {
      path: '/admin',
      component: AdminLayout,
      meta: { admin: true, noindex: true },
      children: [
        {
          path: '',
          name: 'admin-dashboard',
          component: DashboardPage,
          meta: { title: 'لوحة الإدارة - صندوق وادي العجب الخيري' },
        },
        {
          path: 'applications',
          name: 'admin-applications',
          component: ApplicationsPage,
          meta: { title: 'الطلبات - لوحة الإدارة' },
        },
        {
          path: 'applications/:id',
          name: 'admin-application',
          component: ApplicationPage,
          meta: { title: 'طلب مساعدة - لوحة الإدارة' },
        },
        {
          path: 'subscribers',
          name: 'admin-subscribers',
          component: SubscribersPage,
          meta: { title: 'المشتركون - لوحة الإدارة' },
        },
        {
          path: 'subscribers/:id',
          name: 'admin-subscriber',
          component: SubscriberPage,
          meta: { title: 'مشترك - لوحة الإدارة' },
        },
      ],
    },
  ],
})

router.beforeEach(async (to) => {
  if (!to.matched.some((record) => record.meta.admin)) {
    return
  }

  const session = await loadAdminSession()
  const guestOnly = to.matched.some((record) => record.meta.guest)

  if (guestOnly) {
    if (session) {
      return { name: 'admin-dashboard' }
    }

    return
  }

  if (!session) {
    return { name: 'admin-login', query: { next: to.fullPath } }
  }
})

router.afterEach((to) => {
  applyRouteMeta(to)
})
