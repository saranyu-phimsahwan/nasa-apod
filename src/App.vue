<script setup lang="ts">
import { isUsingDemoKey } from './api/apod'
</script>

<template>
  <header class="site-header">
    <div class="container bar">
      <RouterLink to="/" class="brand">🔭 NASA APOD Explorer</RouterLink>
      <span class="tag">Astronomy Picture of the Day</span>
    </div>
  </header>

  <div v-if="isUsingDemoKey" class="container notice">
    กำลังใช้ <code>DEMO_KEY</code> ซึ่งจำกัดจำนวนครั้งที่เรียก API ได้ ตั้งค่า <code>VITE_NASA_API_KEY</code> ในไฟล์ <code>.env</code> เพื่อใช้ key ของคุณเอง
  </div>

  <main class="container">
    <RouterView />
  </main>

  <footer class="container footer">
    ข้อมูลจาก <a href="https://api.nasa.gov/" target="_blank" rel="noopener">NASA Open APIs</a> · APOD
  </footer>
</template>

<style scoped>
.site-header {
  border-bottom: 1px solid var(--border);
  background: rgb(11 15 25 / 0.85);
  backdrop-filter: blur(8px);
  position: sticky;
  top: 0;
  z-index: 10;
}
.bar {
  display: flex;
  align-items: baseline;
  gap: 1rem;
  padding-block: 0.9rem;
}
.brand {
  font-weight: 700;
  font-size: 1.15rem;
  color: var(--text);
  text-decoration: none;
}
.tag {
  color: var(--muted);
  font-size: 0.85rem;
}
@media (max-width: 520px) {
  .tag {
    display: none;
  }
}
.notice {
  margin-top: 1rem;
  padding: 0.6rem 1rem;
  border: 1px solid #6b5a1e;
  background: #2a2410;
  color: #f3d98b;
  border-radius: 8px;
  font-size: 0.85rem;
}
main {
  padding-block: 1.5rem 3rem;
}
.footer {
  padding-block: 1.5rem;
  border-top: 1px solid var(--border);
  color: var(--muted);
  font-size: 0.85rem;
}
</style>
