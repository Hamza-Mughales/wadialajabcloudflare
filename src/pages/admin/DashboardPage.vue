<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import StatusBadge from '@/components/StatusBadge.vue'
import { adminSend, formatDate, type AdminStats, type ApplicationSummary } from '@/lib/admin'

const loading = ref(true)
const message = ref('')
const stats = ref<AdminStats | null>(null)

onMounted(async () => {
  const result = await adminSend<AdminStats>('/api/admin/stats')
  loading.value = false

  if (!result.ok) {
    message.value = result.message
    return
  }

  stats.value = result.data
})

function rows(): ApplicationSummary[] {
  return stats.value?.latestApplications ?? []
}
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold">لوحة التحكم</h1>
    <p class="mt-1 text-sm text-stone-500">ملخص الطلبات والمشتركين</p>
    <p v-if="message" role="alert" class="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{{ message }}</p>
    <p v-if="loading" class="mt-8 text-stone-500">جاري التحميل...</p>

    <template v-else-if="stats">
      <div class="mt-6 grid gap-4 sm:grid-cols-3">
        <RouterLink to="/admin/applications" class="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5">
          <p class="text-sm font-semibold text-amber-800">الطلبات</p>
          <p class="mt-2 text-3xl font-bold">{{ stats.applications }}</p>
          <p class="mt-1 text-sm text-stone-500">إجمالي الطلبات المستلمة</p>
        </RouterLink>
        <RouterLink to="/admin/applications?status=pending" class="rounded-2xl border border-orange-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5">
          <p class="text-sm font-semibold text-orange-800">الطلبات المعلقة</p>
          <p class="mt-2 text-3xl font-bold">{{ stats.pendingApplications }}</p>
          <p class="mt-1 text-sm text-stone-500">بانتظار المراجعة</p>
        </RouterLink>
        <RouterLink to="/admin/subscribers" class="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5">
          <p class="text-sm font-semibold text-emerald-800">المشتركون</p>
          <p class="mt-2 text-3xl font-bold">{{ stats.subscribers }}</p>
          <p class="mt-1 text-sm text-stone-500">إجمالي المشتركين</p>
        </RouterLink>
      </div>

      <section class="mt-6 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        <div class="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <h2 class="font-bold">أحدث طلبات المساعدة</h2>
          <RouterLink to="/admin/applications" class="text-sm font-semibold text-amber-800">كل الطلبات</RouterLink>
        </div>
        <p v-if="rows().length === 0" class="px-5 py-8 text-sm text-stone-500">لا توجد طلبات بعد.</p>
        <div v-else class="overflow-x-auto">
          <table class="w-full min-w-[36rem] text-sm">
            <thead class="bg-stone-50 text-stone-500">
              <tr>
                <th class="px-5 py-3 text-right font-semibold">التاريخ</th>
                <th class="px-5 py-3 text-right font-semibold">الاسم</th>
                <th class="px-5 py-3 text-right font-semibold">الحالة</th>
                <th class="px-5 py-3 text-right font-semibold"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in rows()" :key="row.id" class="border-t border-stone-100">
                <td class="px-5 py-3 whitespace-nowrap">{{ formatDate(row.createdAt) }}</td>
                <td class="px-5 py-3 font-semibold">{{ row.name }}</td>
                <td class="px-5 py-3"><StatusBadge :status="row.status" /></td>
                <td class="px-5 py-3">
                  <RouterLink :to="`/admin/applications/${row.id}`" class="font-semibold text-amber-800">عرض</RouterLink>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </div>
</template>
