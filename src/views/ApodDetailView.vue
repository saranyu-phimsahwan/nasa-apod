<script setup lang="ts">
import { computed, watch } from 'vue'
import ApodMedia from '../components/ApodMedia.vue'
import StatusMessage from '../components/StatusMessage.vue'
import { fetchApodByDate } from '../api/apod'
import { useAsync } from '../composables/useAsync'
import type { ApodNormalized } from '../types/apod'
import { APOD_FIRST_DATE, formatThaiDate, isValidIsoDate, shiftDate, toIsoDate } from '../utils/date'

const props = defineProps<{ date: string }>()

const today = toIsoDate(new Date())
const valid = computed(
  () => isValidIsoDate(props.date) && props.date >= APOD_FIRST_DATE && props.date <= today,
)

const { data, loading, error, run } = useAsync<ApodNormalized>()

function load() {
  if (!valid.value) return
  run((signal) => fetchApodByDate(props.date, signal))
}
watch(() => props.date, load, { immediate: true })

const rawJson = computed(() => (data.value ? JSON.stringify(data.value.raw, null, 2) : ''))

const prevDate = computed(() => shiftDate(props.date, -1))
const nextDate = computed(() => shiftDate(props.date, 1))
const hasPrev = computed(() => prevDate.value >= APOD_FIRST_DATE)
const hasNext = computed(() => nextDate.value <= today)

// ลิงก์กลับไปหน้ารายการของเดือนเดียวกัน
const backTo = computed(() => {
  const [y, m] = props.date.split('-').map(Number)
  return valid.value ? { name: 'list', query: { year: String(y), month: String(m) } } : { name: 'list' }
})

// แสดงข้อมูลทุกฟิลด์ที่ API ส่งมา
const fields = computed(() => {
  const a = data.value
  if (!a) return []
  const rows: { label: string; value: string; link?: boolean }[] = [
    { label: 'วันที่ (date)', value: a.date },
    { label: 'ชื่อเรื่อง (title)', value: a.title },
    { label: 'ลิขสิทธิ์ (copyright)', value: a.copyright || 'ไม่ระบุ (Public Domain)' },
    { label: 'ประเภทสื่อ (media_type)', value: a.media_type },
    { label: 'เวอร์ชันบริการ (service_version)', value: a.service_version },
    { label: 'URL', value: a.url, link: true },
  ]
  if (a.hdurl) rows.push({ label: 'HD URL', value: a.hdurl, link: true })
  if (a.thumbnail_url) rows.push({ label: 'Thumbnail URL', value: a.thumbnail_url, link: true })
  rows.push({ label: 'หน้าเว็บต้นฉบับ', value: a.pageUrl, link: true })
  return rows
})
</script>

<template>
  <article>
    <nav class="topnav">
      <RouterLink :to="backTo" class="back">← กลับไปหน้ารายการ</RouterLink>
      <div class="daynav" v-if="valid">
        <RouterLink v-if="hasPrev" :to="{ name: 'detail', params: { date: prevDate } }" class="btn">‹ วันก่อนหน้า</RouterLink>
        <RouterLink v-if="hasNext" :to="{ name: 'detail', params: { date: nextDate } }" class="btn">วันถัดไป ›</RouterLink>
      </div>
    </nav>

    <StatusMessage
      v-if="!valid"
      kind="empty"
      :message="`วันที่ “${date}” ไม่ถูกต้อง (ต้องอยู่ระหว่าง ${APOD_FIRST_DATE} ถึง ${today})`"
    />
    <StatusMessage v-else-if="loading" kind="loading" />
    <StatusMessage v-else-if="error" kind="error" :message="error" @retry="load" />

    <template v-else-if="data">
      <header class="head">
        <time :datetime="data.date">{{ formatThaiDate(data.date) }}</time>
        <h1>{{ data.title }}</h1>
        <p v-if="data.copyright" class="credit">© {{ data.copyright }}</p>
      </header>

      <div v-if="data.hasDataIssue" class="warning" role="note">
        <strong>⚠ ข้อมูลจาก API วันนี้ไม่สมบูรณ์</strong>
        <ul>
          <li v-if="data.isPlaceholderImage">ช่อง <code>url</code> / <code>hdurl</code> เป็นโลโก้ NASA แทนภาพจริง</li>
          <li v-if="data.isGenericTitle">ช่อง <code>title</code> เป็น “{{ data.title }}” ซึ่งไม่ใช่ชื่อภาพจริง</li>
        </ul>
        <a :href="data.pageUrl" target="_blank" rel="noopener">ดูหน้าต้นฉบับที่ apod.nasa.gov ↗</a>
      </div>

      <div class="layout">
        <div class="media-col">
          <ApodMedia :apod="data" />
        </div>

        <div class="text-col">
          <section>
            <h2>คำอธิบาย (explanation)</h2>
            <p class="explanation">{{ data.explanation }}</p>
            <p v-if="data.tomorrow" class="tomorrow">ภาพของวันพรุ่งนี้: {{ data.tomorrow }}</p>

            <details class="raw">
              <summary>ดูข้อมูลดิบ (JSON) จาก API</summary>
              <pre>{{ rawJson }}</pre>
            </details>
          </section>

          <aside>
            <h2>ข้อมูลทั้งหมด</h2>
            <dl>
              <template v-for="f in fields" :key="f.label">
                <dt>{{ f.label }}</dt>
                <dd>
                  <a v-if="f.link" :href="f.value" target="_blank" rel="noopener">{{ f.value }}</a>
                  <template v-else>{{ f.value }}</template>
                </dd>
              </template>
            </dl>
          </aside>
        </div>
      </div>
    </template>
  </article>
</template>

<style scoped>
.topnav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1.25rem;
}
.daynav {
  display: flex;
  gap: 0.5rem;
}
@media (max-width: 520px) {
  .daynav {
    width: 100%;
  }
  .daynav .btn {
    flex: 1;
  }
}
.head {
  margin-bottom: 1rem;
}
.head time {
  color: var(--accent);
  font-size: 0.9rem;
}
.head h1 {
  margin: 0.25rem 0;
  font-size: clamp(1.5rem, 3vw, 2.2rem);
}
.credit {
  margin: 0;
  color: var(--muted);
}
/*
 * Responsive layout
 * - มือถือ: เรียงต่อกันในคอลัมน์เดียว (รูป -> คำอธิบาย -> ข้อมูล)
 * - แท็บเล็ต (>=700px): รูปเต็มความกว้าง ใต้รูปเป็น 2 คอลัมน์ (คำอธิบาย | ข้อมูล)
 * - จอกว้าง (>=1000px): รูปซ้าย (ค้างไว้ขณะอ่าน) / คำอธิบายและข้อมูลขวา
 */
.layout {
  display: grid;
  gap: 1.5rem;
  margin-top: 1.25rem;
}
.media-col,
.text-col {
  min-width: 0;
}
.text-col {
  display: grid;
  gap: 1.5rem;
  align-content: start;
}
@media (min-width: 700px) {
  .text-col {
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    gap: 2rem;
  }
}
@media (min-width: 1000px) {
  .layout {
    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
    gap: 2rem;
    align-items: start;
  }
  .media-col {
    position: sticky;
    top: 5rem;
  }
  .text-col {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
}
h2 {
  font-size: 1.05rem;
  margin: 0 0 0.75rem;
}
.explanation {
  line-height: 1.75;
  margin: 0;
}
.tomorrow {
  margin: 1rem 0 0;
  color: var(--muted);
  font-style: italic;
}
.warning {
  margin-bottom: 1rem;
  padding: 0.8rem 1rem;
  border: 1px solid #6b5a1e;
  background: #2a2410;
  color: #f3d98b;
  border-radius: 10px;
  font-size: 0.9rem;
}
.warning ul {
  margin: 0.4rem 0;
  padding-left: 1.2rem;
}
.raw {
  margin-top: 1.5rem;
}
.raw summary {
  cursor: pointer;
  color: var(--accent);
}
.raw pre {
  margin: 0.75rem 0 0;
  padding: 1rem;
  background: #05070d;
  border: 1px solid var(--border);
  border-radius: 8px;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 0.8rem;
}
aside {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 1rem 1.25rem;
  align-self: start;
}
dl {
  margin: 0;
}
dt {
  font-size: 0.75rem;
  color: var(--muted);
  margin-top: 0.75rem;
}
dt:first-child {
  margin-top: 0;
}
dd {
  margin: 0.15rem 0 0;
  word-break: break-all;
  font-size: 0.9rem;
}
</style>
