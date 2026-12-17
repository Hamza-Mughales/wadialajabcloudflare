<script setup lang="ts">
import { statusClass, statusLabel } from '@/lib/admin'

defineProps<{ status: string }>()
</script>

<template>
  <span class="inline-flex rounded-full px-2.5 py-1 text-xs font-bold" :class="statusClass(status)">
    {{ statusLabel(status) }}
  </span>
</template>
