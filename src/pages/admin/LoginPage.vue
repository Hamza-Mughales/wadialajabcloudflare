<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { readApiError } from '@/lib/api'
import { setAdminSession } from '@/lib/admin'

const route = useRoute()
const router = useRouter()
const email = ref('')
const password = ref('')
const message = ref('')
const submitting = ref(false)

function nextPath(): string {
  const value = route.query.next
  const path = Array.isArray(value) ? value[0] : value

  if (typeof path !== 'string' || !path.startsWith('/admin') || path.startsWith('//') || path.startsWith('/admin/login')) {
    return '/admin'
  }

  return path
}

async function submit(): Promise<void> {
  message.value = ''
  submitting.value = true

  try {
    const response = await fetch('/api/admin/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: email.value, password: password.value }),
    })

    if (!response.ok) {
      message.value = (await readApiError(response)).message
      return
    }

    const data = (await response.json()) as { email?: string }
    setAdminSession(data.email || email.value.trim())
    await router.push(nextPath())
  } catch {
    message.value = 'تعذر الاتصال بالخادم.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-stone-100 px-4 py-10">
    <form class="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-8 shadow-sm" @submit.prevent="submit">
      <div class="mb-6 text-center">
        <img src="/logo.png" alt="شعار صندوق وادي العجب" class="mx-auto mb-4 h-16 w-16 object-contain" />
        <h1 class="text-2xl font-bold text-stone-900">دخول الإدارة</h1>
        <p class="mt-2 text-sm text-stone-500">مراجعة طلبات المساعدة واشتراكات الصندوق</p>
      </div>

      <label for="email" class="mb-2 block text-sm font-semibold text-stone-700">البريد الإلكتروني</label>
      <input
        id="email"
        v-model="email"
        required
        type="email"
        autocomplete="username"
        class="mb-4 w-full rounded-xl border-2 border-stone-200 px-4 py-3 focus:border-amber-500 focus:outline-none"
      />

      <label for="password" class="mb-2 block text-sm font-semibold text-stone-700">كلمة المرور</label>
      <input
        id="password"
        v-model="password"
        required
        type="password"
        autocomplete="current-password"
        class="mb-5 w-full rounded-xl border-2 border-stone-200 px-4 py-3 focus:border-amber-500 focus:outline-none"
      />

      <p v-if="message" role="alert" class="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{{ message }}</p>

      <button
        type="submit"
        class="w-full cursor-pointer rounded-xl bg-amber-600 py-3 font-bold text-white hover:bg-amber-700 disabled:opacity-60"
        :disabled="submitting"
      >
        {{ submitting ? 'جاري الدخول...' : 'دخول' }}
      </button>

      <RouterLink to="/" class="mt-5 block text-center text-sm text-stone-500 hover:text-stone-800">العودة للموقع</RouterLink>
    </form>
  </div>
</template>
