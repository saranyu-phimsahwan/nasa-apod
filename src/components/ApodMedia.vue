<script setup lang="ts">
import { computed } from 'vue'
import type { ApodNormalized } from '../types/apod'
import { isDirectVideo, toEmbedUrl } from '../utils/media'

const props = defineProps<{ apod: ApodNormalized }>()
const embedUrl = computed(() => toEmbedUrl(props.apod.url))
</script>

<template>
  <figure class="media">
    <div v-if="apod.isPlaceholderImage" class="other">
      <img class="logo" :src="apod.url" alt="NASA logo" />
      <p>API ส่งโลโก้ NASA มาแทนภาพจริงของวันนี้</p>
      <a :href="apod.pageUrl" target="_blank" rel="noopener">ดูภาพต้นฉบับที่ apod.nasa.gov ↗</a>
    </div>
    <a v-else-if="apod.media_type === 'image'" :href="apod.hdurl || apod.url" target="_blank" rel="noopener" title="เปิดภาพความละเอียดสูง">
      <img :src="apod.url" :alt="apod.title" />
    </a>
    <video v-else-if="apod.media_type === 'video' && isDirectVideo(apod.url)" :src="apod.url" controls />
    <div v-else-if="apod.media_type === 'video'" class="frame">
      <iframe :src="embedUrl" :title="apod.title" allow="fullscreen; picture-in-picture" allowfullscreen />
    </div>
    <div v-else class="other">
      <p>สื่อประเภท “{{ apod.media_type }}” ไม่สามารถแสดงในหน้านี้ได้</p>
      <a :href="apod.url" target="_blank" rel="noopener">เปิดดูที่ NASA ↗</a>
    </div>
  </figure>
</template>

<style scoped>
.media {
  margin: 0;
  background: #05070d;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--border);
}
img,
video {
  display: block;
  width: 100%;
  max-height: 80vh;
  object-fit: contain;
  background: #05070d;
}
.frame {
  aspect-ratio: 16 / 9;
}
.frame iframe {
  width: 100%;
  height: 100%;
  border: 0;
}
.other {
  padding: 3rem 1rem;
  text-align: center;
  color: var(--muted);
}
.other .logo {
  width: 120px;
  max-height: none;
  margin: 0 auto 1rem;
  background: transparent;
  opacity: 0.8;
}
</style>
