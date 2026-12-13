<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()
const menuOpen = ref(false)
const scrolled = ref(false)
const showTop = ref(false)
const year = new Date().getFullYear()

const solid = computed(() => menuOpen.value || scrolled.value)
const homeActive = computed(() => route.path === '/')
const applyActive = computed(() => route.path.startsWith('/apply'))

function onScroll(): void {
  scrolled.value = window.scrollY > 50
  showTop.value = window.scrollY > 300
}

function closeMenu(): void {
  menuOpen.value = false
}

function scrollToTop(): void {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <div class="bg-gray-50 antialiased">
    <nav class="fixed left-0 right-0 top-0 z-50 transition-all duration-300" :class="solid ? 'bg-white/95 shadow-lg backdrop-blur-md' : ''">
      <div class="container mx-auto px-4 sm:px-6 lg:px-8">
        <div class="relative flex h-16 items-center justify-between sm:h-20">
          <RouterLink to="/" class="group relative z-10 flex items-center gap-2 sm:gap-3" @click="closeMenu">
            <img
              src="/logo.png"
              class="h-10 w-10 object-contain drop-shadow-lg transition-transform duration-300 group-hover:rotate-6 sm:h-16 sm:w-16"
              alt="شعار صندوق وادي العجب"
            />
            <span class="text-base font-bold drop-shadow-lg sm:text-xl" :class="solid ? 'text-gray-800' : 'text-white'">
              صندوق وادي العجب الخيري
            </span>
          </RouterLink>

          <div class="absolute left-1/2 hidden -translate-x-1/2 items-center gap-10 lg:flex">
            <RouterLink
              to="/"
              class="font-semibold drop-shadow-lg transition-colors duration-200"
              :class="[
                solid ? 'text-gray-800 hover:text-blue-600' : 'text-white hover:text-blue-300',
                homeActive ? (solid ? 'text-blue-600' : 'text-blue-300') : '',
              ]"
            >
              الرئيسية
            </RouterLink>
            <a
              href="/#about"
              class="font-semibold drop-shadow-lg transition-colors duration-200"
              :class="solid ? 'text-gray-800 hover:text-blue-600' : 'text-white hover:text-blue-300'"
            >
              من نحن
            </a>
            <RouterLink
              to="/apply"
              class="font-semibold drop-shadow-lg transition-colors duration-200"
              :class="[
                solid ? 'text-gray-800 hover:text-blue-600' : 'text-white hover:text-blue-300',
                applyActive ? (solid ? 'text-blue-600' : 'text-blue-300') : '',
              ]"
            >
              طلب مساعدة
            </RouterLink>
            <a
              href="/#donate"
              class="font-semibold drop-shadow-lg transition-colors duration-200"
              :class="solid ? 'text-gray-800 hover:text-blue-600' : 'text-white hover:text-blue-300'"
            >
              تبرع الآن
            </a>
          </div>

          <button
            type="button"
            class="relative z-10 rounded-xl p-2.5 transition-colors hover:bg-white/20 lg:hidden"
            :aria-expanded="menuOpen"
            aria-label="القائمة"
            @click.stop="menuOpen = !menuOpen"
          >
            <svg class="h-7 w-7 drop-shadow-lg" :class="solid ? 'text-gray-800' : 'text-white'" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        <div class="mobile-menu lg:hidden" :class="menuOpen ? 'active' : ''">
          <div class="space-y-1 px-2 py-4 pb-4">
            <RouterLink
              to="/"
              class="flex items-center justify-start rounded-xl px-6 py-3 text-lg font-semibold transition-all hover:bg-gray-50"
              :class="homeActive ? 'bg-blue-50 text-blue-600' : 'text-gray-700'"
              @click="closeMenu"
            >
              الرئيسية
            </RouterLink>
            <a
              href="/#about"
              class="flex items-center justify-start rounded-xl px-6 py-3 text-lg font-semibold text-gray-700 transition-all hover:bg-gray-50"
              @click="closeMenu"
            >
              من نحن
            </a>
            <RouterLink
              to="/apply"
              class="flex items-center justify-start rounded-xl px-6 py-3 text-lg font-semibold transition-all hover:bg-gray-50"
              :class="applyActive ? 'bg-blue-50 text-blue-600' : 'text-gray-700'"
              @click="closeMenu"
            >
              طلب مساعدة
            </RouterLink>
            <a
              href="/#donate"
              class="flex items-center justify-start rounded-xl px-6 py-3 text-lg font-semibold text-gray-700 transition-all hover:bg-gray-50"
              @click="closeMenu"
            >
              تبرع الآن
            </a>
            <div class="px-2 pt-3">
              <a
                href="/#donate"
                class="block rounded-2xl bg-gradient-to-r from-blue-500 to-emerald-400 px-8 py-3.5 text-center text-lg font-bold text-white shadow-lg"
                @click="closeMenu"
              >
                ساهم في إنقاذ حياة
              </a>
            </div>
          </div>
        </div>
      </div>
    </nav>

    <main>
      <slot />
    </main>

    <footer class="bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 pb-8 pt-16 text-white">
      <div class="container mx-auto px-4 sm:px-6 lg:px-8">
        <div class="mb-12 grid grid-cols-1 gap-12 md:grid-cols-2">
          <div class="space-y-4">
            <div class="mb-4 flex items-center gap-3">
              <img src="/logo.png" class="h-12 w-12 object-contain" alt="شعار صندوق وادي العجب" />
              <h2 class="text-xl font-bold">صندوق وادي العجب</h2>
            </div>
            <p class="leading-relaxed text-gray-300">
              نسعى لمد يد العون والمساعدة للمحتاجين في مجتمعنا من خلال مشاريع خيرية متنوعة تشمل التعليم والصحة والإغاثة.
            </p>
          </div>

          <div>
            <h2 class="mb-6 text-xl font-bold">تواصل معنا</h2>
            <ul class="space-y-4">
              <li class="flex items-start gap-3">
                <svg class="mt-1 h-6 w-6 shrink-0 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <a class="text-gray-300" dir="ltr" href="tel:+967771426679">+967771426679</a>
              </li>
              <li class="flex items-start gap-3">
                <svg class="mt-1 h-6 w-6 shrink-0 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span class="text-gray-300">اليمن - صنعاء - تعز</span>
              </li>
            </ul>
          </div>
        </div>

        <div class="border-t border-white/10 pt-8">
          <div class="flex flex-col-reverse items-center justify-between gap-4 sm:flex-row">
            <a
              href="https://hamza-mughales.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              class="group flex items-center gap-2 text-gray-400 transition-all duration-300 hover:text-white"
            >
              <svg class="h-5 w-5 transition-transform group-hover:scale-110" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
              <span class="text-sm font-medium">صُنع بـ 🤍 حمزة</span>
            </a>
            <p class="text-center text-gray-400 sm:flex-1">© {{ year }} صندوق وادي العجب الخيري.</p>
          </div>
        </div>
      </div>
    </footer>

    <button
      type="button"
      class="fixed bottom-8 left-8 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
      :class="showTop ? 'visible opacity-100' : 'invisible opacity-0'"
      aria-label="العودة للأعلى"
      @click="scrollToTop"
    >
      <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18" />
      </svg>
    </button>
  </div>
</template>
