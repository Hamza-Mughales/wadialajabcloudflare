<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import TurnstileWidget from '@/components/TurnstileWidget.vue'
import CharityLayout from '@/layouts/CharityLayout.vue'
import { readApiError } from '@/lib/api'

const router = useRouter()
const name = ref('')
const phone = ref('')
const description = ref('')
const company = ref('')
const token = ref('')
const files = ref<File[]>([])
const dragging = ref(false)
const submitting = ref(false)
const message = ref('')
const fields = ref<Record<string, string>>({})
const fileInput = ref<HTMLInputElement | null>(null)

const previews = computed(() =>
  files.value.map((file) => ({
    name: file.name,
    size: `${(file.size / 1024).toFixed(1)} KB`,
    pdf: file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'),
  })),
)

function onPick(event: Event): void {
  const input = event.target as HTMLInputElement
  files.value = input.files ? [...input.files] : []
}

function onDrop(event: DragEvent): void {
  dragging.value = false
  files.value = event.dataTransfer?.files ? [...event.dataTransfer.files] : []
}

async function submit(): Promise<void> {
  message.value = ''
  fields.value = {}

  if (!token.value) {
    message.value = 'يرجى إكمال التحقق أولاً.'
    return
  }

  submitting.value = true
  const body = new FormData()
  body.set('name', name.value)
  body.set('phone', phone.value)
  body.set('description', description.value)
  body.set('turnstileToken', token.value)
  body.set('company', company.value)

  for (const file of files.value) {
    body.append('files', file)
  }

  try {
    const response = await fetch('/api/applications', { method: 'POST', body })

    if (!response.ok) {
      const error = await readApiError(response)
      message.value = error.message
      fields.value = error.fields
      return
    }

    await router.push('/apply/success')
  } catch {
    message.value = 'تعذر الاتصال بالخادم. حاول مرة أخرى.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <CharityLayout>
    <section class="relative overflow-hidden bg-gradient-to-br from-blue-900 via-cyan-900 to-teal-900 pb-12 pt-32">
      <div class="absolute inset-0 opacity-10">
        <div class="pattern-dots absolute inset-0" />
      </div>
      <div class="container relative z-10 mx-auto px-4 text-center">
        <h1 class="mb-4 text-4xl font-extrabold text-white sm:text-5xl">طلب مساعدة طبية</h1>
        <p class="mx-auto max-w-2xl text-xl text-blue-100">
          نحن هنا لنقف بجانبك. يرجى تزويدنا بالمعلومات والوثائق اللازمة لدراسة حالتك وتقديم الدعم المناسب.
        </p>
      </div>
    </section>

    <section class="bg-gray-50 py-16">
      <div class="container mx-auto px-4">
        <div class="mx-auto grid max-w-6xl grid-cols-1 items-start gap-12 lg:grid-cols-3">
          <div class="rounded-3xl border border-blue-50 bg-white p-8 shadow-xl">
            <h2 class="mb-6 text-2xl font-bold text-gray-900">تعليمات التقديم</h2>
            <ol class="space-y-6 text-gray-600">
              <li>1. قم بتجهيز الوثائق المطلوبة (تقارير طبية، وصفات أدوية، فواتير حديثة).</li>
              <li>2. يجب أن تكون الصور أو ملفات الـ PDF واضحة ومقروءة تماماً.</li>
              <li>3. اكتب شرحاً موجزاً لحالتك واحتياجك الفعلي.</li>
              <li>4. سيقوم فريقنا بمراجعة الطلب والتواصل معك في أقرب وقت ممكن.</li>
            </ol>
            <div class="mt-10 rounded-2xl border border-blue-100 bg-blue-50 p-5">
              <p class="text-sm font-medium leading-relaxed text-blue-800">
                <span class="mb-1 block font-bold underline">تنبيه:</span>
                يتم التعامل مع كافة البيانات والوثائق بسرية تامة وتستخدم فقط لأغراض تقييم الحالة الطبية.
              </p>
            </div>
          </div>

          <form class="rounded-3xl border border-gray-100 bg-white p-8 shadow-2xl sm:p-12 lg:col-span-2" @submit.prevent="submit">
            <div v-if="message" class="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-600">
              <p class="font-bold">{{ message }}</p>
            </div>

            <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label for="name" class="mb-2 block text-lg font-bold text-gray-800">الاسم الكامل</label>
                <input id="name" v-model="name" required maxlength="255" class="w-full rounded-2xl border-2 border-gray-100 bg-gray-50 px-6 py-4 text-gray-700" :class="fields.name ? 'border-red-300 bg-red-50' : ''" />
                <p v-if="fields.name" class="mt-1 text-sm font-medium text-red-500">{{ fields.name }}</p>
              </div>
              <div>
                <label for="phone" class="mb-2 block text-lg font-bold text-gray-800">رقم الجوال</label>
                <input id="phone" v-model="phone" required maxlength="20" placeholder="777777777" class="w-full rounded-2xl border-2 border-gray-100 bg-gray-50 px-6 py-4 text-gray-700" :class="fields.phone ? 'border-red-300 bg-red-50' : ''" />
                <p v-if="fields.phone" class="mt-1 text-sm font-medium text-red-500">{{ fields.phone }}</p>
              </div>
            </div>

            <div class="mt-8">
              <label for="description" class="mb-4 block text-xl font-bold text-gray-800">اشرح لنا حالتك أو طلبك</label>
              <textarea id="description" v-model="description" required rows="6" maxlength="4000" placeholder="اكتب هنا تفاصيل حالتك الطبية والاحتياج المطلوب..." class="w-full resize-none rounded-2xl border-2 border-gray-100 bg-gray-50 px-6 py-4 text-lg text-gray-700" :class="fields.description ? 'border-red-300 bg-red-50' : ''" />
              <p v-if="fields.description" class="mt-1 text-sm font-medium text-red-500">{{ fields.description }}</p>
            </div>

            <div class="mt-8">
              <p class="mb-4 text-xl font-bold text-gray-800">رفع الملفات والتقارير</p>
              <div
                class="cursor-pointer rounded-3xl border-2 border-dashed px-6 py-10 text-center transition"
                :class="dragging || fields.files ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:border-blue-400 hover:bg-blue-50/50'"
                @click="fileInput?.click()"
                @dragenter.prevent="dragging = true"
                @dragover.prevent="dragging = true"
                @dragleave.prevent="dragging = false"
                @drop.prevent="onDrop"
              >
                <p class="text-lg font-bold text-blue-600">اضغط لرفع الملفات</p>
                <p class="text-sm text-gray-600">أو قم بسحب وإسقاط الملفات هنا</p>
                <p class="mt-2 text-xs text-gray-500">PNG, JPG, PDF (بحد أقصى 5MB، وحتى 5 ملفات)</p>
                <input id="file-upload" ref="fileInput" class="sr-only" type="file" multiple accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" @change="onPick" />
              </div>
              <p v-if="fields.files" class="mt-2 text-center text-sm font-medium text-red-500">{{ fields.files }}</p>
              <ul class="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                <li v-for="file in previews" :key="file.name" class="rounded-xl border border-gray-200 bg-gray-50 p-3 text-center">
                  <p class="text-xs font-semibold" :class="file.pdf ? 'text-red-500' : 'text-blue-500'">{{ file.pdf ? 'PDF' : 'صورة' }}</p>
                  <p class="mt-2 truncate text-xs text-gray-500" :title="file.name">{{ file.name }}</p>
                  <p class="text-[10px] text-gray-400">{{ file.size }}</p>
                </li>
              </ul>
            </div>

            <div class="sr-only" aria-hidden="true">
              <label for="company">الشركة</label>
              <input id="company" v-model="company" tabindex="-1" autocomplete="off" />
            </div>

            <div class="mt-8">
              <TurnstileWidget v-model="token" />
            </div>

            <button type="submit" class="mt-8 flex w-full cursor-pointer items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-emerald-500 py-5 text-xl font-extrabold text-white shadow-xl transition hover:-translate-y-1 disabled:cursor-not-allowed disabled:opacity-50" :disabled="submitting">
              {{ submitting ? 'جاري الإرسال...' : 'إرسال الطلب' }}
            </button>
            <p class="mt-6 text-center text-sm text-gray-500">اتصال آمن ومحمي</p>
          </form>

          <div class="rounded-3xl bg-gradient-to-br from-gray-900 to-blue-900 p-8 text-white shadow-xl">
            <h2 class="mb-4 text-xl font-bold">تحتاج مساعدة؟</h2>
            <p class="mb-6 italic text-blue-200">إذا واجهت أي مشكلة في رفع الملفات، يرجى التواصل معنا مباشرة.</p>
            <a href="tel:+967771426679" class="text-lg font-bold hover:text-emerald-400" dir="ltr">+967771426679</a>
          </div>
        </div>
      </div>
    </section>
  </CharityLayout>
</template>
