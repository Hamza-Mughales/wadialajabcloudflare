<script setup lang="ts">
import { onMounted, ref } from 'vue'

const token = defineModel<string>({ required: true })
const element = ref<HTMLElement | null>(null)
const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY

function renderWidget(): void {
  if (!element.value || !window.turnstile || !siteKey) {
    return
  }

  window.turnstile.render(element.value, {
    sitekey: siteKey,
    callback: (value: string) => {
      token.value = value
    },
    'expired-callback': () => {
      token.value = ''
    },
    'error-callback': () => {
      token.value = ''
    },
  })
}

onMounted(() => {
  if (!siteKey) {
    return
  }

  if (window.turnstile) {
    renderWidget()
    return
  }

  const existing = document.querySelector<HTMLScriptElement>('script[data-turnstile]')

  if (existing) {
    existing.addEventListener('load', renderWidget, { once: true })
    return
  }

  const script = document.createElement('script')
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
  script.async = true
  script.dataset.turnstile = 'true'
  script.addEventListener('load', renderWidget, { once: true })
  document.head.appendChild(script)
})
</script>

<template>
  <div>
    <div ref="element" />
    <p v-if="!siteKey" class="mt-2 text-sm text-red-600">مفتاح التحقق غير مضبوط.</p>
  </div>
</template>
