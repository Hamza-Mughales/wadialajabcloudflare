<script setup lang="ts">
import { ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { adminSend, formatDate, jsonInit, type SubscriberRecord } from '@/lib/admin'

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const saving = ref(false)
const missing = ref(false)
const message = ref('')
const errorMessage = ref('')
const fields = ref<Record<string, string>>({})
const subscriber = ref<SubscriberRecord | null>(null)
const name = ref('')
const phone = ref('')
const amount = ref('')
const email = ref('')
const fieldClass = 'w-full rounded-xl border-2 border-stone-200 px-4 py-3 focus:border-amber-500 focus:outline-none'

function assign(record: SubscriberRecord): void {
  subscriber.value = record
  name.value = record.name
  phone.value = record.phone
  amount.value = String(record.amount)
  email.value = record.email ?? ''
}

async function load(): Promise<void> {
  loading.value = true
  missing.value = false
  message.value = ''
  errorMessage.value = ''
  const result = await adminSend<{ subscriber: SubscriberRecord }>(`/api/admin/subscribers/${route.params.id}`)
  loading.value = false

  if (!result.ok) {
    missing.value = true
    errorMessage.value = result.message
    subscriber.value = null
    return
  }

  assign(result.data.subscriber)
}

watch(() => route.params.id, () => void load(), { immediate: true })

async function save(): Promise<void> {
  if (!subscriber.value) {
    return
  }

  saving.value = true
  message.value = ''
  errorMessage.value = ''
  fields.value = {}
  const result = await adminSend<{ subscriber: SubscriberRecord }>(
    `/api/admin/subscribers/${subscriber.value.id}`,
    jsonInit('PATCH', {
      name: name.value,
      phone: phone.value,
      amount: amount.value,
      email: email.value,
    }),
  )
  saving.value = false

  if (!result.ok) {
    errorMessage.value = result.message
    fields.value = result.fields
    return
  }

  assign(result.data.subscriber)
  message.value = 'تم حفظ التعديلات.'
}

async function remove(): Promise<void> {
  if (!subscriber.value || !window.confirm('حذف هذا المشترك نهائياً؟')) {
    return
  }

  const result = await adminSend<{ ok: true }>(`/api/admin/subscribers/${subscriber.value.id}`, { method: 'DELETE' })

  if (!result.ok) {
    errorMessage.value = result.message
    return
  }

  await router.push('/admin/subscribers')
}
</script>

<template>
  <div>
    <RouterLink to="/admin/subscribers" class="text-sm font-semibold text-amber-800">العودة للمشتركين</RouterLink>
    <p v-if="loading" class="mt-8 text-stone-500">جاري التحميل...</p>
    <p v-else-if="missing" class="mt-8 rounded-2xl bg-white px-5 py-10 text-center text-stone-500">{{ errorMessage || 'المشترك غير موجود.' }}</p>

    <form v-else-if="subscriber" class="mt-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm" @submit.prevent="save">
      <h1 class="text-2xl font-bold">{{ subscriber.name }}</h1>
      <p class="mt-1 text-sm text-stone-500">مشترك رقم {{ subscriber.id }} · {{ formatDate(subscriber.createdAt) }}</p>
      <p v-if="message" class="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{{ message }}</p>
      <p v-if="errorMessage" role="alert" class="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{{ errorMessage }}</p>

      <div class="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label for="name" class="mb-2 block text-sm font-semibold">الاسم الكامل</label>
          <input id="name" v-model="name" required maxlength="255" :class="fieldClass" />
          <p v-if="fields.name" class="mt-1 text-sm text-red-600">{{ fields.name }}</p>
        </div>
        <div>
          <label for="phone" class="mb-2 block text-sm font-semibold">رقم الهاتف</label>
          <input id="phone" v-model="phone" required maxlength="20" dir="ltr" :class="fieldClass" />
          <p v-if="fields.phone" class="mt-1 text-sm text-red-600">{{ fields.phone }}</p>
        </div>
        <div>
          <label for="amount" class="mb-2 block text-sm font-semibold">المبلغ الشهري</label>
          <input id="amount" v-model="amount" required type="number" min="1" step="1" :class="fieldClass" />
          <p v-if="fields.amount" class="mt-1 text-sm text-red-600">{{ fields.amount }}</p>
        </div>
        <div>
          <label for="email" class="mb-2 block text-sm font-semibold">البريد الإلكتروني (اختياري)</label>
          <input id="email" v-model="email" type="email" maxlength="255" :class="fieldClass" />
          <p v-if="fields.email" class="mt-1 text-sm text-red-600">{{ fields.email }}</p>
        </div>
      </div>

      <div class="mt-5 flex flex-wrap gap-3">
        <button type="submit" class="cursor-pointer rounded-xl bg-amber-600 px-5 py-3 font-bold text-white disabled:opacity-60" :disabled="saving">
          {{ saving ? 'جاري الحفظ...' : 'حفظ' }}
        </button>
        <button type="button" class="cursor-pointer rounded-xl border border-red-300 px-5 py-3 font-semibold text-red-700" @click="remove">حذف المشترك</button>
      </div>
    </form>
  </div>
</template>
