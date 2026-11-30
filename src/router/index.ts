import { createRouter, createWebHashHistory } from 'vue-router'
import ApodListView from '../views/ApodListView.vue'

// ใช้ hash history เพื่อให้ deploy บน static hosting (GitHub Pages) ได้โดยไม่ต้องตั้งค่า rewrite
export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'list', component: ApodListView },
    {
      path: '/apod/:date',
      name: 'detail',
      component: () => import('../views/ApodDetailView.vue'),
      props: true,
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior(_to, _from, saved) {
    return saved ?? { top: 0 }
  },
})
