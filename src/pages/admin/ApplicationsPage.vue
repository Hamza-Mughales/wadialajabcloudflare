<script setup lang="ts">
import { ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import StatusBadge from '@/components/StatusBadge.vue'
import { adminSend, formatDate, type ApplicationSummary } from '@/lib/admin'

const route = useRoute()
const router = useRouter()
const q = ref('')
const status = ref('')
const loading = ref(true)
const message = ref('')
const rows = ref<ApplicationSummary[]>([])

const statuses = [
  { value: '', label: 'كل الحالات' },
  { value: 'pending', label: 'قيد الانتظار' },
  { value: 'under_review', label: 'تحت المراجعة' },
  { value: 'approved', label: 'مقبول' },
  { value: 'rejected', label: 'مرفوض' },
  { value: 'completed', label: 'مكتمل' },
]

async function load(): Promise<void> {
  loading.value = true
  message.value = ''
  const params = new URLSearchParams()

  if (q.value.trim()) {
    params.set('q', q.value.trim())
  }

  if (status.value) {
    params.set('status', status.value)
  }

  const result = await adminSend<{ applications: ApplicationSummary[] }>(`/api/admin/applications?${params}`)
  loading.value = false

  if (!result.ok) {
    rows.value = []
    message.value = result.message
    return
  }

  rows.value = result.data.applications
}

watch(
  () => [route.query.q, route.query.status],
  () => {
    q.value = typeof route.query.q === 'string' ? route.query.q : ''
    status.value = typeof route.query.status === 'string' ? route.query.status : ''
    void load()
  },
  { immediate: true },
)

async function applyFilters(): Promise<void> {
  await router.replace({
    query: {
      q: q.value.trim() || undefined,
      status: status.value || undefined,
    },
  })
}
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold">الطلبات المقدمة</h1>
    <p class="mt-1 text-sm text-stone-500">طلبات المساعدة الطبية</p>

    <form class="mt-5 flex flex-col gap-3 sm:flex-row" @submit.prevent="applyFilters">
      <input
        v-model="q"
        type="search"
        placeholder="بحث بالاسم أو الهاتف"
        class="w-full rounded-xl border-2 border-stone-200 bg-white px-4 py-3 focus:border-amber-500 focus:outline-none"
      />
      <select v-model="status" class="rounded-xl border-2 border-stone-200 bg-white px-4 py-3 focus:border-amber-500 focus:outline-none" @change="applyFilters">
        <option v-for="item in statuses" :key="item.value" :value="item.value">{{ item.label }}</option>
      </select>
      <button type="submit" class="cursor-pointer rounded-xl bg-amber-600 px-5 py-3 font-bold text-white hover:bg-amber-700">بحث</button>
    </form>

    <p v-if="message" role="alert" class="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{{ message }}</p>
    <p v-if="loading" class="mt-8 text-stone-500">جاري التحميل...</p>
    <p v-else-if="rows.length === 0" class="mt-8 rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-10 text-center text-stone-500">لا توجد طلبات مطابقة.</p>

    <div v-else class="mt-5 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[44rem] text-sm">
          <thead class="bg-stone-50 text-stone-500">
            <tr>
              <th class="px-4 py-3 text-right font-semibold">#</th>
              <th class="px-4 py-3 text-right font-semibold">الاسم الكامل</th>
              <th class="px-4 py-3 text-right font-semibold">رقم الهاتف</th>
              <th class="px-4 py-3 text-right font-semibold">الحالة</th>
              <th class="px-4 py-3 text-right font-semibold">تاريخ التقديم</th>
              <th class="px-4 py-3 text-right font-semibold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.id" class="border-t border-stone-100">
              <td class="px-4 py-3">{{ row.id }}</td>
              <td class="px-4 py-3 font-semibold">{{ row.name }}</td>
              <td class="px-4 py-3" dir="ltr">{{ row.phone }}</td>
              <td class="px-4 py-3"><StatusBadge :status="row.status" /></td>
              <td class="px-4 py-3 whitespace-nowrap">{{ formatDate(row.createdAt) }}</td>
              <td class="px-4 py-3">
                <RouterLink :to="`/admin/applications/${row.id}`" class="font-semibold text-amber-800">عرض</RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
