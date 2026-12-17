<script setup lang="ts">
import { ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import StatusBadge from '@/components/StatusBadge.vue'
import { adminSend, formatBytes, formatDate, jsonInit, type ApplicationDetail } from '@/lib/admin'

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const saving = ref(false)
const uploading = ref(false)
const missing = ref(false)
const message = ref('')
const errorMessage = ref('')
const fields = ref<Record<string, string>>({})
const application = ref<ApplicationDetail | null>(null)
const name = ref('')
const phone = ref('')
const description = ref('')
const status = ref('pending')
const adminNotes = ref('')
const uploadInput = ref<HTMLInputElement | null>(null)
const preview = ref<{ url: string; image: boolean; name: string } | null>(null)

const statuses = [
  { value: 'pending', label: 'قيد الانتظار' },
  { value: 'under_review', label: 'تحت المراجعة' },
  { value: 'approved', label: 'مقبول' },
  { value: 'rejected', label: 'مرفوض' },
  { value: 'completed', label: 'مكتمل' },
]

const fieldClass = 'w-full rounded-xl border-2 border-stone-200 px-4 py-3 focus:border-amber-500 focus:outline-none'

function assign(record: ApplicationDetail): void {
  application.value = record
  name.value = record.name
  phone.value = record.phone
  description.value = record.description
  status.value = record.status
  adminNotes.value = record.adminNotes ?? ''
}

async function load(): Promise<void> {
  loading.value = true
  missing.value = false
  message.value = ''
  errorMessage.value = ''
  fields.value = {}
  const result = await adminSend<{ application: ApplicationDetail }>(`/api/admin/applications/${route.params.id}`)
  loading.value = false

  if (!result.ok) {
    missing.value = true
    errorMessage.value = result.message
    application.value = null
    return
  }

  assign(result.data.application)
}

watch(() => route.params.id, () => void load(), { immediate: true })

async function save(): Promise<void> {
  if (!application.value) {
    return
  }

  saving.value = true
  message.value = ''
  errorMessage.value = ''
  fields.value = {}
  const result = await adminSend<{ application: ApplicationDetail }>(
    `/api/admin/applications/${application.value.id}`,
    jsonInit('PATCH', {
      name: name.value,
      phone: phone.value,
      description: description.value,
      status: status.value,
      adminNotes: adminNotes.value,
    }),
  )
  saving.value = false

  if (!result.ok) {
    errorMessage.value = result.message
    fields.value = result.fields
    return
  }

  assign(result.data.application)
  message.value = 'تم حفظ التعديلات.'
}

async function upload(): Promise<void> {
  if (!application.value || !uploadInput.value?.files?.length) {
    errorMessage.value = 'اختر ملفاً واحداً على الأقل.'
    return
  }

  uploading.value = true
  message.value = ''
  errorMessage.value = ''
  fields.value = {}
  const body = new FormData()

  for (const file of uploadInput.value.files) {
    body.append('files', file)
  }

  const result = await adminSend<{ application: ApplicationDetail }>(`/api/admin/applications/${application.value.id}/files`, {
    method: 'POST',
    body,
  })
  uploading.value = false

  if (!result.ok) {
    errorMessage.value = result.message
    fields.value = result.fields
    return
  }

  uploadInput.value.value = ''
  assign(result.data.application)
  message.value = 'تم رفع الملفات.'
}

async function remove(): Promise<void> {
  if (!application.value) {
    return
  }

  const confirmed = window.confirm('حذف هذا الطلب ومرفقاته نهائياً؟')

  if (!confirmed) {
    return
  }

  const result = await adminSend<{ ok: true }>(`/api/admin/applications/${application.value.id}`, { method: 'DELETE' })

  if (!result.ok) {
    errorMessage.value = result.message
    return
  }

  await router.push('/admin/applications')
}

function openPreview(file: ApplicationDetail['files'][number]): void {
  if (!application.value) {
    return
  }

  preview.value = {
    url: `/api/admin/applications/${application.value.id}/files/${file.id}`,
    image: file.contentType.startsWith('image/'),
    name: file.originalName,
  }
}

function fileUrl(fileId: number, download: boolean): string {
  const base = `/api/admin/applications/${application.value?.id}/files/${fileId}`
  return download ? `${base}?download=1` : base
}
</script>

<template>
  <div>
    <RouterLink to="/admin/applications" class="text-sm font-semibold text-amber-800">العودة للطلبات</RouterLink>
    <p v-if="loading" class="mt-8 text-stone-500">جاري التحميل...</p>
    <p v-else-if="missing" class="mt-8 rounded-2xl bg-white px-5 py-10 text-center text-stone-500">{{ errorMessage || 'الطلب غير موجود.' }}</p>

    <form v-else-if="application" class="mt-4 space-y-5" @submit.prevent="save">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold">{{ application.name }}</h1>
          <p class="mt-1 text-sm text-stone-500">طلب رقم {{ application.id }} · {{ formatDate(application.createdAt) }}</p>
        </div>
        <StatusBadge :status="application.status" />
      </div>

      <p v-if="message" class="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{{ message }}</p>
      <p v-if="errorMessage" role="alert" class="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{{ errorMessage }}</p>

      <section class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 class="mb-4 font-bold">معلومات مقدم الطلب</h2>
        <div class="grid gap-4 sm:grid-cols-2">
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
          <div class="sm:col-span-2">
            <label for="description" class="mb-2 block text-sm font-semibold">وصف الطلب</label>
            <textarea id="description" v-model="description" required rows="5" maxlength="4000" :class="fieldClass" />
            <p v-if="fields.description" class="mt-1 text-sm text-red-600">{{ fields.description }}</p>
          </div>
        </div>
      </section>

      <section class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 class="mb-4 font-bold">إجراءات الإدارة</h2>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label for="status" class="mb-2 block text-sm font-semibold">الحالة</label>
            <select id="status" v-model="status" :class="fieldClass">
              <option v-for="item in statuses" :key="item.value" :value="item.value">{{ item.label }}</option>
            </select>
            <p v-if="fields.status" class="mt-1 text-sm text-red-600">{{ fields.status }}</p>
          </div>
          <div>
            <p class="mb-2 text-sm font-semibold">تاريخ المراجعة</p>
            <p class="rounded-xl bg-stone-50 px-4 py-3 text-sm">{{ application.reviewedAt ? formatDate(application.reviewedAt) : 'لم يتم المراجعة بعد.' }}</p>
          </div>
          <div class="sm:col-span-2">
            <label for="notes" class="mb-2 block text-sm font-semibold">ملاحظات الإدارة</label>
            <textarea id="notes" v-model="adminNotes" rows="4" maxlength="4000" :class="fieldClass" />
            <p v-if="fields.adminNotes" class="mt-1 text-sm text-red-600">{{ fields.adminNotes }}</p>
          </div>
        </div>
      </section>

      <section class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 class="mb-4 font-bold">المرفقات</h2>
        <p v-if="application.files.length === 0" class="text-sm text-stone-500">لا توجد مرفقات.</p>
        <ul v-else class="grid gap-3 sm:grid-cols-2">
          <li v-for="file in application.files" :key="file.id" class="rounded-xl border border-stone-200 p-4">
            <p class="font-semibold break-all">{{ file.originalName }}</p>
            <p class="mt-1 text-xs text-stone-500">{{ formatBytes(file.sizeBytes) }}</p>
            <div class="mt-3 flex gap-3 text-sm font-semibold">
              <button type="button" class="cursor-pointer text-amber-800" @click="openPreview(file)">عرض</button>
              <a :href="fileUrl(file.id, true)" class="text-stone-700">تنزيل</a>
            </div>
          </li>
        </ul>
        <div class="mt-4">
          <label for="files" class="mb-2 block text-sm font-semibold">إضافة مرفقات (JPG, PNG, PDF — حتى 5 ملفات)</label>
          <input id="files" ref="uploadInput" type="file" accept="image/jpeg,image/png,application/pdf,.jpg,.jpeg,.png,.pdf" multiple class="block w-full text-sm" />
          <p v-if="fields.files" class="mt-1 text-sm text-red-600">{{ fields.files }}</p>
          <button type="button" class="mt-3 cursor-pointer rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold disabled:opacity-60" :disabled="uploading" @click="upload">
            {{ uploading ? 'جاري الرفع...' : 'رفع الملفات' }}
          </button>
        </div>
      </section>

      <div class="flex flex-wrap gap-3">
        <button type="submit" class="cursor-pointer rounded-xl bg-amber-600 px-5 py-3 font-bold text-white hover:bg-amber-700 disabled:opacity-60" :disabled="saving">
          {{ saving ? 'جاري الحفظ...' : 'حفظ' }}
        </button>
        <button type="button" class="cursor-pointer rounded-xl border border-red-300 px-5 py-3 font-semibold text-red-700" @click="remove">حذف الطلب</button>
      </div>
    </form>

    <div v-if="preview" class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" @click.self="preview = null">
      <div class="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white">
        <div class="flex items-center justify-between gap-3 border-b border-stone-200 px-4 py-3">
          <p class="truncate font-semibold">{{ preview.name }}</p>
          <button type="button" class="cursor-pointer rounded-lg px-3 py-1 text-sm font-semibold" @click="preview = null">إغلاق</button>
        </div>
        <img v-if="preview.image" :src="preview.url" :alt="preview.name" class="max-h-[80vh] w-full bg-stone-100 object-contain" />
        <iframe v-else :src="preview.url" :title="preview.name" class="h-[80vh] w-full" />
      </div>
    </div>
  </div>
</template>
