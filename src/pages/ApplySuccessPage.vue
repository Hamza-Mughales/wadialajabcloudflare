<script setup lang="ts">
import { RouterLink } from 'vue-router'
import CharityLayout from '@/layouts/CharityLayout.vue'
</script>

<template>
  <CharityLayout>
    <div class="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-900 via-cyan-900 to-teal-900 px-4 py-12">
      <div class="w-full max-w-md rounded-3xl bg-white p-10 text-center shadow-2xl">
        <div class="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-500">
          <svg class="h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 class="mb-4 text-3xl font-extrabold text-gray-900">تم استلام طلبك بنجاح</h1>
        <p class="mb-8 leading-relaxed text-gray-600">
          نشكرك على تواصلك معنا. سيقوم فريقنا بمراجعة طلبك والوثائق المرفقة، وسيتم التواصل معك قريباً عبر الهاتف المسجل.
        </p>
        <RouterLink to="/" class="inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-emerald-500 px-8 py-4 font-bold text-white">
          العودة للصفحة الرئيسية
        </RouterLink>
      </div>
    </div>
  </CharityLayout>
</template>
