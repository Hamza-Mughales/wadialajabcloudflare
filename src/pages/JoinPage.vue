<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import TurnstileWidget from '@/components/TurnstileWidget.vue'
import { readApiError } from '@/lib/api'

const router = useRouter()
const name = ref('')
const phone = ref('')
const amount = ref('')
const email = ref('')
const company = ref('')
const token = ref('')
const submitting = ref(false)
const errors = ref<string[]>([])

async function submit(): Promise<void> {
  errors.value = []

  if (!token.value) {
    errors.value = ['يرجى إكمال التحقق أولاً.']
    return
  }

  submitting.value = true

  try {
    const response = await fetch('/api/subscribers', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: name.value,
        phone: phone.value,
        amount: amount.value,
        email: email.value,
        turnstileToken: token.value,
        company: company.value,
      }),
    })

    if (!response.ok) {
      const error = await readApiError(response)
      errors.value = Object.keys(error.fields).length > 0 ? Object.values(error.fields) : [error.message]
      return
    }

    await router.push('/join/success')
  } catch {
    errors.value = ['تعذر الاتصال بالخادم. حاول مرة أخرى.']
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="relative flex min-h-screen items-center justify-center overflow-x-hidden bg-gradient-to-br from-[#667eea] via-[#764ba2] to-[#f093fb] p-4 sm:p-6">
    <div class="relative w-full max-w-md animate-slideUp rounded-3xl bg-white/95 p-6 shadow-2xl backdrop-blur-xl sm:p-10">
      <h1 class="mb-8 bg-gradient-to-r from-[#667eea] to-[#764ba2] bg-clip-text text-center text-3xl font-bold leading-tight text-transparent sm:text-4xl">
        انضم إلى صندوق <br />وادي العجب الخيري
      </h1>

      <div v-if="errors.length" class="mb-6 rounded-xl border-2 border-red-400 bg-red-50 p-4">
        <ul class="space-y-1 text-sm text-red-700">
          <li v-for="error in errors" :key="error">{{ error }}</li>
        </ul>
      </div>

      <form @submit.prevent="submit">
        <div class="mb-5">
          <label for="name" class="mb-2 block text-sm font-semibold text-gray-700">الاسم الكامل <span class="text-red-600">*</span></label>
          <input id="name" v-model="name" required maxlength="255" placeholder="أدخل اسمك الكامل" class="w-full rounded-xl border-2 border-gray-200 px-4 py-3 focus:border-[#667eea] focus:outline-none" />
        </div>
        <div class="mb-5">
          <label for="phone" class="mb-2 block text-sm font-semibold text-gray-700">رقم الهاتف <span class="text-red-600">*</span></label>
          <input id="phone" v-model="phone" required maxlength="20" placeholder="مثال: 777111222" class="w-full rounded-xl border-2 border-gray-200 px-4 py-3 focus:border-[#667eea] focus:outline-none" />
        </div>
        <div class="mb-5">
          <label for="amount" class="mb-2 block text-sm font-semibold text-gray-700">المبلغ الشهري <span class="text-red-600">*</span></label>
          <input id="amount" v-model="amount" required type="number" min="1" step="1" placeholder="مثال: 1000" class="w-full rounded-xl border-2 border-gray-200 px-4 py-3 focus:border-[#667eea] focus:outline-none" />
        </div>
        <div class="mb-5">
          <label for="email" class="mb-2 block text-sm font-semibold text-gray-700">البريد الإلكتروني (اختياري)</label>
          <input id="email" v-model="email" type="email" maxlength="255" placeholder="example@email.com" class="w-full rounded-xl border-2 border-gray-200 px-4 py-3 focus:border-[#667eea] focus:outline-none" />
        </div>
        <div class="sr-only" aria-hidden="true">
          <label for="company">الشركة</label>
          <input id="company" v-model="company" tabindex="-1" autocomplete="off" />
        </div>
        <div class="mb-5">
          <TurnstileWidget v-model="token" />
        </div>
        <button type="submit" class="mt-2 w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#667eea] to-[#764ba2] py-4 text-lg font-bold text-white shadow-lg disabled:opacity-60" :disabled="submitting">
          {{ submitting ? 'جاري الإرسال...' : 'انضم الآن' }}
        </button>
        <p class="mt-6 text-center text-sm leading-relaxed text-gray-600">
          مساهمتك ليست مجرد مبلغ… إنها رحمة تصل لمن يحتاجها. شكرًا ليدك التي تعين وتواسي وتخفّف عن الآخرين.
        </p>
      </form>
    </div>
  </div>
</template>
