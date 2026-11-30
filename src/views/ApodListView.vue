<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ApodCard from '../components/ApodCard.vue'
import InfiniteSentinel from '../components/InfiniteSentinel.vue'
import MonthPicker from '../components/MonthPicker.vue'
import StatusMessage from '../components/StatusMessage.vue'
import { useLazyApod } from '../composables/useLazyApod'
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
const { items, loading, error, done, totalDays, reset, loadMore, retry } = useLazyApod()

// sentinel ถูกสร้างใหม่ทุกครั้งที่เปลี่ยนเดือน (key) เพื่อให้ observer ตรวจตำแหน่งใหม่
const sentinelKey = ref(0)

async function afterLoad() {
  // ถ้าจอสูงจนเห็น sentinel ตั้งแต่แรก observer จะไม่ยิงซ้ำ จึงสร้าง sentinel ใหม่ให้ตรวจอีกรอบ
  await nextTick()
  sentinelKey.value++
}

// โหลดก้อนถัดไปเฉพาะเมื่อผู้ใช้ scroll จริง ไม่ยิงต่อเองแค่เพราะการ์ดยังไม่เต็มจอ
const userScrolled = ref(false)

function onScroll() {
  if (userScrolled.value || window.scrollY <= 0) return
  userScrolled.value = true
  // sentinel อาจอยู่ในสายตาอยู่แล้ว (observer ไม่ยิงซ้ำ) จึงสร้างใหม่ให้ตรวจอีกรอบ
  sentinelKey.value++
}
onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

async function onVisible() {
  if (!userScrolled.value) return
  await loadMore()
  await afterLoad()
}

/** ปุ่มโหลดเพิ่ม: สำหรับกรณีที่รายการสั้นจน scroll ไม่ได้ */
async function onLoadMoreClick() {
  userScrolled.value = true
  await onVisible()
}

watch(
  range,
  async (r) => {
    userScrolled.value = false
    await reset(r)
    await afterLoad()
  },
  { immediate: true },
)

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
          · โหลดแล้ว {{ items.length }} / {{ totalDays }} วัน
        </p>
      </div>
      <MonthPicker :year="selected.year" :month="selected.month" @change="onChange" />
    </div>

    <div v-if="items.length" class="grid">
      <ApodCard v-for="item in items" :key="item.date" :apod="item" />
    </div>

    <StatusMessage v-if="loading" kind="loading" :message="items.length ? 'กำลังโหลดเพิ่ม…' : undefined" />
    <StatusMessage v-else-if="error" kind="error" :message="error" @retry="retry().then(afterLoad)" />
    <StatusMessage v-else-if="done && items.length === 0" kind="empty" message="เดือนนี้ไม่มีข้อมูล" />
    <p v-else-if="done" class="end">แสดงครบทั้งเดือนแล้ว</p>

    <div v-if="!done && !loading && !error && items.length" class="more">
      <button type="button" @click="onLoadMoreClick">โหลดเพิ่ม</button>
    </div>

    <InfiniteSentinel v-if="!done && !loading && !error" :key="sentinelKey" @visible="onVisible" />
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
  font-size: clamp(1.5rem, 5vw, 1.8rem);
}
@media (max-width: 560px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }
}
.sub {
  margin: 0.25rem 0 0;
  color: var(--muted);
  font-size: 0.9rem;
}
.more {
  display: flex;
  justify-content: center;
  padding: 1.5rem 0 0.5rem;
}
.end {
  text-align: center;
  color: var(--muted);
  padding: 2rem 0 0.5rem;
  font-size: 0.9rem;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1.25rem;
}
</style>
