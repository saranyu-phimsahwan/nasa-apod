<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * วางไว้ท้ายรายการ เมื่อเลื่อนมาใกล้ (rootMargin) จะ emit 'visible'
 * ใช้ IntersectionObserver แทนการฟัง scroll event เพื่อประสิทธิภาพ
 */
const props = withDefaults(defineProps<{ rootMargin?: string }>(), { rootMargin: '400px' })
const emit = defineEmits<{ visible: [] }>()
const el = ref<HTMLElement | null>(null)
let observer: IntersectionObserver | null = null

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) emit('visible')
    },
    { rootMargin: props.rootMargin },
  )
  if (el.value) observer.observe(el.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="el" class="sentinel" aria-hidden="true" />
</template>

<style scoped>
.sentinel {
  height: 1px;
}
</style>
