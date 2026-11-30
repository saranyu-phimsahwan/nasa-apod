<script setup lang="ts">
defineProps<{ kind: 'loading' | 'error' | 'empty'; message?: string }>()
defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="status" :class="kind" role="status">
    <div v-if="kind === 'loading'" class="spinner" aria-hidden="true" />
    <p>{{ message ?? (kind === 'loading' ? 'กำลังโหลดข้อมูลจาก NASA…' : 'ไม่พบข้อมูล') }}</p>
    <button v-if="kind === 'error'" @click="$emit('retry')">ลองใหม่</button>
  </div>
</template>

<style scoped>
.status {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: 4rem 1rem;
  text-align: center;
  color: var(--muted);
}
.error p {
  color: #ff8a8a;
}
.spinner {
  width: 2.5rem;
  height: 2.5rem;
  border: 3px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
