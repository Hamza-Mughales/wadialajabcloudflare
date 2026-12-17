<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { clearAdminSession, loadAdminSession } from '@/lib/admin'

const route = useRoute()
const router = useRouter()
const email = ref('')
const open = ref(false)

const items = [
  { to: '/admin', label: 'لوحة التحكم', exact: true },
  { to: '/admin/applications', label: 'الطلبات', exact: false },
  { to: '/admin/subscribers', label: 'المشتركون', exact: false },
]

function isActive(item: (typeof items)[number]): boolean {
  if (item.exact) {
    return route.path === item.to
  }

  return route.path === item.to || route.path.startsWith(`${item.to}/`)
}

function linkClass(item: (typeof items)[number]): string {
  return isActive(item) ? 'bg-amber-100 font-bold text-amber-950' : 'text-stone-700 hover:bg-stone-100'
}

onMounted(async () => {
  const session = await loadAdminSession()
  email.value = session?.email ?? ''
})

async function logout(): Promise<void> {
  await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' })
  clearAdminSession()
  open.value = false
  await router.push({ name: 'admin-login' })
}
</script>

<template>
  <div class="min-h-screen bg-stone-100 text-stone-900">
    <div v-if="open" class="fixed inset-0 z-30 bg-black/40 lg:hidden" @click="open = false" />

    <aside
      class="fixed inset-y-0 right-0 z-40 w-64 flex-col border-l border-stone-200 bg-white"
      :class="open ? 'flex' : 'hidden lg:flex'"
    >
      <RouterLink to="/admin" class="flex items-center gap-3 border-b border-stone-200 px-5 py-5" @click="open = false">
        <img src="/logo.png" alt="شعار صندوق وادي العجب" class="h-12 w-12 object-contain" />
        <span class="text-sm font-bold leading-5">صندوق وادي العجب<br />لوحة الإدارة</span>
      </RouterLink>

      <nav class="flex flex-1 flex-col gap-1 p-3">
        <RouterLink
          v-for="item in items"
          :key="item.to"
          :to="item.to"
          class="rounded-xl px-4 py-3 text-sm transition"
          :class="linkClass(item)"
          @click="open = false"
        >
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="border-t border-stone-200 p-4">
        <p class="mb-3 truncate text-xs text-stone-500" dir="ltr">{{ email }}</p>
        <button type="button" class="w-full cursor-pointer rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold hover:bg-stone-50" @click="logout">
          تسجيل الخروج
        </button>
      </div>
    </aside>

    <div class="lg:pr-64">
      <header class="sticky top-0 z-20 flex items-center justify-between border-b border-stone-200 bg-white px-4 py-3 lg:hidden">
        <button type="button" class="cursor-pointer rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold" @click="open = true">القائمة</button>
        <span class="text-sm font-bold">لوحة الإدارة</span>
        <button type="button" class="cursor-pointer text-sm font-semibold text-stone-600" @click="logout">خروج</button>
      </header>
      <main class="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
        <RouterView />
      </main>
    </div>
  </div>
</template>
