<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ApodNormalized } from '../types/apod'
import { formatThaiDate } from '../utils/date'
import { thumbnailOf } from '../utils/media'

const props = defineProps<{ apod: ApodNormalized }>()
const thumb = computed(() => thumbnailOf(props.apod))
const broken = ref(false)
const loaded = ref(false)
</script>

<template>
  <RouterLink :to="{ name: 'detail', params: { date: apod.date } }" class="card">
    <div class="thumb">
      <img
        v-if="thumb && !broken"
        :src="thumb"
        :alt="apod.title"
        loading="lazy"
        decoding="async"
        :class="{ loaded, contain: apod.isPlaceholderImage }"
        @load="loaded = true"
        @error="broken = true"
      />
      <div v-else class="placeholder">
        ไม่มีภาพตัวอย่าง
      </div>
      <span v-if="apod.hasDataIssue" class="badge warn" title="ข้อมูลจาก API ไม่สมบูรณ์">⚠ ข้อมูลไม่สมบูรณ์</span>
      <span v-else-if="apod.media_type !== 'image'" class="badge">▶ {{ apod.media_type === 'video' ? 'วิดีโอ' : apod.media_type }}</span>
    </div>
    <div class="body">
      <time :datetime="apod.date">{{ formatThaiDate(apod.date) }}</time>
      <h3>{{ apod.title }}</h3>
      <p>{{ apod.explanation }}</p>
    </div>
  </RouterLink>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  overflow: hidden;
  color: inherit;
  text-decoration: none;
  transition: transform 0.15s, border-color 0.15s, box-shadow 0.15s;
}
.card:hover,
.card:focus-visible {
  transform: translateY(-3px);
  border-color: var(--accent);
  box-shadow: 0 8px 24px rgb(0 0 0 / 0.35);
}
.thumb {
  position: relative;
  aspect-ratio: 4 / 3;
  /* ล็อกขนาดช่องรูปให้เท่ากันทุกใบ ไม่ให้รูปที่สูง/ใหญ่ดันช่องให้ยืดออก */
  overflow: hidden;
  flex: none;
  background: #0b0f19;
}
.thumb {
  background: linear-gradient(100deg, #0b0f19 30%, #1a2338 50%, #0b0f19 70%);
  background-size: 200% 100%;
  animation: shimmer 1.4s linear infinite;
}
@keyframes shimmer {
  to {
    background-position: -200% 0;
  }
}
.thumb img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  opacity: 0;
  transition: opacity 0.4s;
}
.thumb img.loaded {
  opacity: 1;
}
/* ภาพที่ API ส่งมาเป็นโลโก้: แสดงทั้งภาพ ไม่ crop */
.thumb img.contain {
  object-fit: contain;
  padding: 1.5rem;
  box-sizing: border-box;
}
.placeholder {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: var(--muted);
  font-size: 0.85rem;
  padding: 1rem;
  text-align: center;
}
.badge {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  background: rgb(0 0 0 / 0.7);
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
  font-size: 0.75rem;
}
.badge.warn {
  background: rgb(120 90 10 / 0.9);
  color: #ffe7a3;
}
.body {
  flex: 1;
  padding: 0.9rem 1rem 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
time {
  font-size: 0.8rem;
  color: var(--accent);
}
h3 {
  margin: 0;
  font-size: 1.05rem;
  line-height: 1.3;
  /* จองที่ชื่อเรื่อง 2 บรรทัดเสมอ (ยาวกว่านั้นตัดด้วย …) ให้คำอธิบายเริ่มที่ตำแหน่งเดียวกันทุกใบ */
  min-height: calc(2 * 1.3em);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
p {
  margin: 0;
  font-size: 0.85rem;
  color: var(--muted);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
