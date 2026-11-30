<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ApodCard from '../components/ApodCard.vue'
import MonthPicker from '../components/MonthPicker.vue'
import StatusMessage from '../components/StatusMessage.vue'
import { fetchApodRange } from '../api/apod'
import { useAsync } from '../composables/useAsync'
import type { ApodNormalized } from '../types/apod'
import { MONTH_NAMES_TH, getMonthRange, isMonthAvailable } from '../utils/date'

const route = useRoute()
const router = useRouter()

// ปี/เดือนเก็บใน URL (?year=2022&month=9) เพื่อให้แชร์ลิงก์ได้และกด back กลับมาเดือนเดิม
const selected = computed(() => {
  const now = new Date()
  const year = Number(route.query.year)
  const month = Number(route.query.month)
  if (Number.isInteger(year) && Number.isInteger(month) && isMonthAvailable(year, month)) {
    return { year, month }
  }
  return { year: now.getFullYear(), month: now.getMonth() + 1 }
})

const range = computed(() => getMonthRange(selected.value.year, selected.value.month))
const { data, loading, error, run } = useAsync<ApodNormalized[]>()

function load() {
  const r = range.value
  if (!r) return
  run((signal) => fetchApodRange(r.start, r.end, signal))
}

watch(range, load, { immediate: true })

function onChange(value: { year: number; month: number }) {
  router.push({ name: 'list', query: { year: String(value.year), month: String(value.month) } })
}

const heading = computed(() => `${MONTH_NAMES_TH[selected.value.month - 1]} ${selected.value.year}`)
</script>

<template>
  <section>
    <div class="toolbar">
      <div>
        <h1>{{ heading }}</h1>
        <p v-if="range" class="sub">
          {{ range.start }} ถึง {{ range.end }}
          <template v-if="data && !loading"> · {{ data.length }} รายการ</template>
        </p>
      </div>
      <MonthPicker :year="selected.year" :month="selected.month" @change="onChange" />
    </div>

    <StatusMessage v-if="loading" kind="loading" />
    <StatusMessage v-else-if="error" kind="error" :message="error" @retry="load" />
    <StatusMessage v-else-if="data && data.length === 0" kind="empty" message="เดือนนี้ไม่มีข้อมูล" />
    <div v-else-if="data" class="grid">
      <ApodCard v-for="item in data" :key="item.date" :apod="item" />
    </div>
  </section>
</template>

<style scoped>
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1.5rem;
}
h1 {
  margin: 0;
  font-size: 1.8rem;
}
.sub {
  margin: 0.25rem 0 0;
  color: var(--muted);
  font-size: 0.9rem;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1.25rem;
}
</style>
