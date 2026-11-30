<script setup lang="ts">
import { computed } from 'vue'
import { MONTH_NAMES_TH, availableMonths, availableYears, isMonthAvailable, shiftMonth } from '../utils/date'

const props = defineProps<{ year: number; month: number }>()
const emit = defineEmits<{ change: [value: { year: number; month: number }] }>()

const years = availableYears()
const months = computed(() => availableMonths(props.year))

const prev = computed(() => shiftMonth(props.year, props.month, -1))
const next = computed(() => shiftMonth(props.year, props.month, 1))
const hasPrev = computed(() => isMonthAvailable(prev.value.year, prev.value.month))
const hasNext = computed(() => isMonthAvailable(next.value.year, next.value.month))

function onYear(e: Event) {
  const year = Number((e.target as HTMLSelectElement).value)
  const allowed = availableMonths(year)
  // ถ้าเดือนเดิมไม่มีในปีใหม่ (เช่น 1995 หรือปีปัจจุบัน) เลือกเดือนที่ใกล้ที่สุดแทน
  const month = allowed.includes(props.month)
    ? props.month
    : props.month < allowed[0] ? allowed[0] : allowed[allowed.length - 1]
  emit('change', { year, month })
}

function onMonth(e: Event) {
  emit('change', { year: props.year, month: Number((e.target as HTMLSelectElement).value) })
}
</script>

<template>
  <div class="picker">
    <button class="nav-btn" :disabled="!hasPrev" aria-label="เดือนก่อนหน้า" @click="emit('change', prev)">‹</button>

    <label class="field">
      <span>เดือน</span>
      <select :value="month" @change="onMonth">
        <option v-for="m in months" :key="m" :value="m">{{ MONTH_NAMES_TH[m - 1] }}</option>
      </select>
    </label>

    <label class="field">
      <span>ปี (ค.ศ.)</span>
      <select :value="year" @change="onYear">
        <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
      </select>
    </label>

    <button class="nav-btn" :disabled="!hasNext" aria-label="เดือนถัดไป" @click="emit('change', next)">›</button>
  </div>
</template>

<style scoped>
.picker {
  display: flex;
  align-items: flex-end;
  gap: 0.75rem;
  flex-wrap: wrap;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.8rem;
  color: var(--muted);
}
select {
  min-width: 9rem;
}
.nav-btn {
  width: 2.5rem;
  height: 2.5rem;
  font-size: 1.4rem;
  line-height: 1;
}
/* มือถือ: ‹ [เดือน] [ปี] › อยู่แถวเดียวกัน และกว้างเต็มจอ */
@media (max-width: 560px) {
  .picker {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) minmax(0, 0.8fr) auto;
    gap: 0.5rem;
    width: 100%;
  }
  select {
    min-width: 0;
    width: 100%;
  }
}
</style>
