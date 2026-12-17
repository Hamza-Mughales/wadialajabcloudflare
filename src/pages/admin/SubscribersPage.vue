<script setup lang="ts">
import { ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { adminSend, formatAmount, formatDate, jsonInit, type SubscriberRecord } from '@/lib/admin'

const route = useRoute()
const router = useRouter()
const q = ref('')
const loading = ref(true)
const message = ref('')
const errorMessage = ref('')
const fields = ref<Record<string, string>>({})
const rows = ref<SubscriberRecord[]>([])
const creating = ref(false)
const saving = ref(false)
const name = ref('')
const phone = ref('')
const amount = ref('1000')
const email = ref('')
const fieldClass = 'w-full rounded-xl border-2 border-stone-200 px-4 py-3 focus:border-amber-500 focus:outline-none'

async function load(): Promise<void> {
  loading.value = true
  const params = new URLSearchParams()

  if (q.value.trim()) {
    params.set('q', q.value.trim())
  }

  const result = await adminSend<{ subscribers: SubscriberRecord[] }>(`/api/admin/subscribers?${params}`)
  loading.value = false

  if (!result.ok) {
    rows.value = []
    errorMessage.value = result.message
    return
  }

  rows.value = result.data.subscribers
}

watch(
  () => route.query.q,
  () => {
    q.value = typeof route.query.q === 'string' ? route.query.q : ''
    void load()
  },
  { immediate: true },
)

async function applyFilters(): Promise<void> {
  await router.replace({ query: { q: q.value.trim() || undefined } })
}

async function createSubscriber(): Promise<void> {
  saving.value = true
  message.value = ''
  errorMessage.value = ''
  fields.value = {}
  const result = await adminSend<{ subscriber: SubscriberRecord }>(
    '/api/admin/subscribers',
    jsonInit('POST', {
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

  name.value = ''
  phone.value = ''
  amount.value = '1000'
  email.value = ''
  creating.value = false
  message.value = 'تمت إضافة المشترك.'
  await load()
}
</script>

<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold">المشتركون</h1>
        <p class="mt-1 text-sm text-stone-500">الاشتراكات الشهرية</p>
      </div>
      <button type="button" class="cursor-pointer rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-bold text-white" @click="creating = !creating">
        {{ creating ? 'إغلاق' : 'إضافة مشترك' }}
      </button>
    </div>

    <form v-if="creating" class="mt-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm" @submit.prevent="createSubscriber">
      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <label for="new-name" class="mb-2 block text-sm font-semibold">الاسم الكامل</label>
          <input id="new-name" v-model="name" required maxlength="255" :class="fieldClass" />
          <p v-if="fields.name" class="mt-1 text-sm text-red-600">{{ fields.name }}</p>
        </div>
        <div>
          <label for="new-phone" class="mb-2 block text-sm font-semibold">رقم الهاتف</label>
          <input id="new-phone" v-model="phone" required maxlength="20" dir="ltr" :class="fieldClass" />
          <p v-if="fields.phone" class="mt-1 text-sm text-red-600">{{ fields.phone }}</p>
        </div>
        <div>
          <label for="new-amount" class="mb-2 block text-sm font-semibold">المبلغ الشهري</label>
          <input id="new-amount" v-model="amount" required type="number" min="1" step="1" :class="fieldClass" />
          <p v-if="fields.amount" class="mt-1 text-sm text-red-600">{{ fields.amount }}</p>
        </div>
        <div>
          <label for="new-email" class="mb-2 block text-sm font-semibold">البريد الإلكتروني (اختياري)</label>
          <input id="new-email" v-model="email" type="email" maxlength="255" :class="fieldClass" />
          <p v-if="fields.email" class="mt-1 text-sm text-red-600">{{ fields.email }}</p>
        </div>
      </div>
      <button type="submit" class="mt-4 cursor-pointer rounded-xl bg-stone-900 px-5 py-3 font-bold text-white disabled:opacity-60" :disabled="saving">
        {{ saving ? 'جاري الحفظ...' : 'حفظ المشترك' }}
      </button>
    </form>

    <form class="mt-5 flex gap-3" @submit.prevent="applyFilters">
      <input v-model="q" type="search" placeholder="بحث بالاسم أو الهاتف أو البريد" class="w-full rounded-xl border-2 border-stone-200 bg-white px-4 py-3 focus:border-amber-500 focus:outline-none" />
      <button type="submit" class="cursor-pointer rounded-xl bg-amber-600 px-5 py-3 font-bold text-white">بحث</button>
    </form>

    <p v-if="message" class="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{{ message }}</p>
    <p v-if="errorMessage" role="alert" class="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{{ errorMessage }}</p>
    <p v-if="loading" class="mt-8 text-stone-500">جاري التحميل...</p>
    <p v-else-if="rows.length === 0" class="mt-8 rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-10 text-center text-stone-500">لا يوجد مشتركون.</p>

    <div v-else class="mt-5 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[44rem] text-sm">
          <thead class="bg-stone-50 text-stone-500">
            <tr>
              <th class="px-4 py-3 text-right font-semibold">الاسم الكامل</th>
              <th class="px-4 py-3 text-right font-semibold">رقم الهاتف</th>
              <th class="px-4 py-3 text-right font-semibold">المبلغ الشهري</th>
              <th class="px-4 py-3 text-right font-semibold">البريد الإلكتروني</th>
              <th class="px-4 py-3 text-right font-semibold">التاريخ</th>
              <th class="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.id" class="border-t border-stone-100">
              <td class="px-4 py-3 font-semibold">{{ row.name }}</td>
              <td class="px-4 py-3" dir="ltr">{{ row.phone }}</td>
              <td class="px-4 py-3">{{ formatAmount(row.amount) }}</td>
              <td class="px-4 py-3" dir="ltr">{{ row.email || '—' }}</td>
              <td class="px-4 py-3 whitespace-nowrap">{{ formatDate(row.createdAt) }}</td>
              <td class="px-4 py-3">
                <RouterLink :to="`/admin/subscribers/${row.id}`" class="font-semibold text-amber-800">عرض</RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
