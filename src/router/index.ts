import { createRouter, createWebHistory } from 'vue-router'
import { applyRouteMeta } from '@/composables/usePageMeta'
import ApplyPage from '@/pages/ApplyPage.vue'
import ApplySuccessPage from '@/pages/ApplySuccessPage.vue'
import HomePage from '@/pages/HomePage.vue'
import JoinPage from '@/pages/JoinPage.vue'
import JoinSuccessPage from '@/pages/JoinSuccessPage.vue'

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
  ],
})

router.afterEach((to) => {
  applyRouteMeta(to)
})
