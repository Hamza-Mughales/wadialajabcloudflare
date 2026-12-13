<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'

onMounted(() => {
  const colors = ['#667eea', '#764ba2', '#f093fb', '#10b981', '#fbbf24']

  for (let index = 0; index < 40; index += 1) {
    window.setTimeout(() => {
      const piece = document.createElement('div')
      piece.className = 'confetti'
      piece.style.left = `${Math.random() * 100}%`
      piece.style.background = colors[Math.floor(Math.random() * colors.length)] ?? '#667eea'
      piece.style.animationDuration = `${Math.random() * 3 + 2}s`
      document.body.appendChild(piece)
      window.setTimeout(() => piece.remove(), 5000)
    }, index * 30)
  }
})
</script>

<template>
  <div class="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#667eea] via-[#764ba2] to-[#f093fb] p-4 sm:p-6">
    <div class="relative w-full max-w-lg animate-slideUp rounded-3xl bg-white/95 p-8 text-center shadow-2xl backdrop-blur-xl sm:p-12">
      <div class="mx-auto mb-8 h-[100px] w-[100px]">
        <svg class="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
          <circle class="checkmark-circle" cx="26" cy="26" r="25" fill="none" />
          <path class="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
        </svg>
      </div>
      <h1 class="mb-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] bg-clip-text text-4xl font-bold text-transparent sm:text-5xl">شكراً لك!</h1>
      <p class="mb-8 text-lg leading-relaxed text-gray-700">
        وصلنا تسجيلك بنجاح، وشكرًا لك على دعمك. بفضل عطائك يستمر الخير ويصل أثره للمحتاجين.
      </p>
      <RouterLink to="/" class="inline-block rounded-xl bg-gradient-to-r from-[#667eea] to-[#764ba2] px-10 py-4 text-lg font-bold text-white shadow-lg">
        العودة للصفحة الرئيسية
      </RouterLink>
      <p class="mt-8 border-t-2 border-gray-200 pt-8 text-xl font-semibold text-green-600">جزاك الله خيراً وبارك في مالك</p>
    </div>
  </div>
</template>
