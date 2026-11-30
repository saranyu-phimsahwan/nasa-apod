# Prompts ที่ใช้กับ AI

โปรเจกต์นี้ใช้ AI (Claude) ช่วยเขียนโค้ด ด้านล่างคือ prompt ที่ใช้ตามลำดับขั้นตอน

## ขั้นที่ 1: ทำความเข้าใจโจทย์

> (วางโจทย์ข้อสอบปฏิบัติทั้งหมด) ต้องทำอะไรบ้าง

AI สรุปสิ่งที่ต้องทำ ได้แก่ สมัคร API key, หน้ารายการ (เลือกปี/เดือน → `start_date`/`end_date`), หน้ารายละเอียด, กรณีพิเศษ (วิดีโอ, วันแรกของ APOD 1995-06-16, end_date ไม่เกินวันนี้), README, prompts.md, demo และการส่งอีเมล

## ขั้นที่ 2: สร้างโปรเจกต์

> ทำให้หน่อย ใช้ vue3 เป็น front end

AI ทำสิ่งต่อไปนี้:

1. สร้างโปรเจกต์ด้วย `npm create vite@latest -- --template vue-ts` แล้วติดตั้ง `vue-router` และ `vitest`
2. เขียน type ของข้อมูล APOD (`src/types/apod.ts`)
3. เขียน util คำนวณช่วงวันที่ของเดือน (`src/utils/date.ts`) และจัดการลิงก์วิดีโอ/thumbnail (`src/utils/media.ts`)
4. เขียน API client พร้อม cache และข้อความ error ภาษาไทย (`src/api/apod.ts`)
5. เขียน composable `useAsync` สำหรับ loading/error และยกเลิก request เก่า
6. สร้าง component: `MonthPicker`, `ApodCard`, `ApodMedia`, `StatusMessage`
7. สร้างหน้า `ApodListView` (ปี/เดือนอยู่ใน URL query) และ `ApodDetailView` (แสดงทุกฟิลด์ + ปุ่มวันก่อนหน้า/ถัดไป)
8. เขียน unit test และ GitHub Actions workflow สำหรับ deploy ขึ้น GitHub Pages
9. ทดสอบ build และรันในเบราว์เซอร์ (headless) โดย mock API เพื่อตรวจหน้ารายการ การเปลี่ยนปี หน้ารายละเอียด และการแสดงวิดีโอ
10. เขียน README.md และไฟล์นี้

## ขั้นที่ 3: ถามเรื่องการออกแบบ (ไม่มีการแก้โค้ด)

> back end ไม่มีหรอ

AI อธิบายว่าโจทย์ไม่บังคับให้มี backend พร้อมบอกข้อดีข้อเสียของการเพิ่ม backend proxy (ซ่อน key, cache ฝั่ง server, deploy ยุ่งขึ้น)

> เขาให้ใช้ vue หรือ react ก็ได้ใช่ไหม

AI ยืนยันว่าโจทย์บังคับแค่ TypeScript ไม่ได้กำหนด framework

> ส่วน api อยู่ไหนอะ

AI อธิบายว่าโค้ดเรียก API อยู่ที่ `src/api/apod.ts` และไล่ลำดับการทำงานตั้งแต่เลือกเดือนจนถึงเรียก NASA

## ขั้นที่ 4: ย้าย BASE_URL ไปตั้งค่าใน .env

> const BASE_URL = 'https://api.nasa.gov/planetary/apod' ควรซ่อนไหม

AI อธิบายว่าไม่ต้องซ่อนเพราะเป็น URL สาธารณะ สิ่งที่ต้องดูแลคือ API key แต่แนะนำให้ย้ายไป `.env` เพื่อเปลี่ยนปลายทางได้โดยไม่ต้องแก้โค้ด

> แก้ไขให้หน่อย เขียน .md ให้ด้วย

AI แก้ไข:

1. `src/api/apod.ts`: อ่าน `BASE_URL` จาก `VITE_APOD_BASE_URL` ถ้าไม่ตั้งค่าใช้ URL ของ NASA เป็นค่าเริ่มต้น
2. `src/vite-env.d.ts`: เพิ่ม type ของ `VITE_APOD_BASE_URL`
3. `.env.example`: เพิ่มตัวแปรใหม่พร้อมคำอธิบาย
4. `README.md`: เพิ่มตาราง Environment variables และหมายเหตุด้านความปลอดภัย
5. `prompts.md`: บันทึก prompt ขั้นที่ 3 และ 4

## ขั้นที่ 5: ถามเรื่องการตั้งค่า API key

> key ใส่ไว้ในไหน

AI อธิบายให้ใส่ key ในไฟล์ `.env` ที่โฟลเดอร์หลัก (`VITE_NASA_API_KEY=...`) แล้วรัน dev server ใหม่ และตอน deploy ให้ใส่ใน GitHub Secret ชื่อ `NASA_API_KEY`

## ขั้นที่ 6: จัดการข้อมูลจริงที่ API ส่งมาไม่สมบูรณ์

> (วาง JSON ที่ได้จาก API จริงด้านล่าง) ประเภท data เขียนลง prompt แล้วจัดการแสดงผลตามนี้เลย

```json
{
  "date": "2026-09-26",
  "explanation": "Sometimes, the Moon visits the Pleiades. Technically, this means that the orbit of our Moon takes it nearly in front of the famous Pleiades star cluster, which is far in the distance. The technical term for the event is a conjunction, and the Moon is famous for its passings near all planets and several well-known bright stars. The Moon's tilted and precessing orbit makes occultations -- when it passes directly in front of part of the Seven Sisters star cluster -- bunchy, with the current epoch starting in 2023 and continuing monthly until 2029. After that, though, the next occultation won't occur until 2042. Taken from Dhaka, Bangladesh, last week, the featured image is a composite where previous exposures of the Pleiades taken nearby were digitally added to bring up the star cluster's iconic blue glow. The full Moon captured, known in some cultures as a Beaver Moon, was slightly closer than usual, causing its larger-than-usual appearance known as a supermoon.Tomorrow's picture: open space\t\t\t\t\t\t",
  "hdurl": "https://science.nasa.gov/wp-content/themes/nasa-child/assets/images/nasa-logo@2x.png",
  "media_type": "image",
  "service_version": "v1",
  "title": "NASA Science",
  "url": "https://science.nasa.gov/wp-content/themes/nasa-child/assets/images/nasa-logo@2x.png"
}
```

ปัญหาที่พบในข้อมูลนี้:

| ฟิลด์ | ปัญหา |
| --- | --- |
| `url`, `hdurl` | เป็นโลโก้ NASA (`nasa-logo@2x.png`) ไม่ใช่ภาพของวันนั้น |
| `title` | เป็น `"NASA Science"` ไม่ใช่ชื่อภาพจริง |
| `explanation` | มีข้อความ `Tomorrow's picture: open space` ติดท้าย ไม่มีช่องว่างหลังจุด (`supermoon.Tomorrow's`) และมี `\t` ต่อท้ายหลายตัว |
| `copyright` | ไม่มีฟิลด์นี้ (แปลว่าเป็น Public Domain) |

ประเภทข้อมูล (TypeScript):

```ts
// ข้อมูลดิบจาก API
interface Apod {
  date: string            // "YYYY-MM-DD"
  title: string
  explanation: string
  url: string
  hdurl?: string           // มีเฉพาะ media_type = "image"
  media_type: 'image' | 'video' | 'other' | string
  service_version: string
  copyright?: string       // ไม่มี = Public Domain
  thumbnail_url?: string   // มีเมื่อส่ง thumbs=true และเป็นวิดีโอ
}

// ข้อมูลหลังผ่าน normalizeApod() ที่ใช้แสดงผล
interface ApodNormalized extends Apod {
  raw: Apod                    // ข้อมูลดิบเดิม
  tomorrow?: string            // ข้อความ "Tomorrow's picture" ที่ตัดออก
  pageUrl: string              // https://apod.nasa.gov/apod/apYYMMDD.html
  isPlaceholderImage: boolean  // url/hdurl เป็นโลโก้
  isGenericTitle: boolean      // title เป็นชื่อทั่วไป เช่น "NASA Science"
  hasDataIssue: boolean
}
```

AI แก้ไข:

1. `src/utils/apod.ts` (ใหม่): `normalizeApod()` ทำความสะอาด `explanation`, ตรวจภาพโลโก้และชื่อทั่วไป, สร้างลิงก์หน้าต้นฉบับ apod.nasa.gov
2. `src/types/apod.ts`: เพิ่ม type `ApodNormalized`
3. `src/api/apod.ts`: ส่งข้อมูลทุกรายการผ่าน `normalizeApod()` ก่อนคืนค่า
4. หน้ารายการ (`ApodCard.vue`): ไม่แสดงโลโก้เป็นรูปการ์ด แสดง "API ไม่ได้ส่งภาพของวันนี้มา" และป้าย "⚠ ข้อมูลไม่สมบูรณ์"
5. หน้ารายละเอียด:
   - กล่องเตือนบอกว่าฟิลด์ไหนมีปัญหา พร้อมลิงก์ไปหน้าต้นฉบับ
   - `ApodMedia.vue` แสดงโลโก้ขนาดเล็กพร้อมคำอธิบาย แทนการแสดงเหมือนภาพจริง
   - แสดง "ภาพของวันพรุ่งนี้" แยกออกมา
   - เพิ่มลิงก์หน้าเว็บต้นฉบับ
   - เพิ่มส่วน "ดูข้อมูลดิบ (JSON)" เพื่อแสดงข้อมูลทั้งหมดตามที่ API ส่งมาจริง
6. `tests/fixtures/apod-2026-09-26.json` + `tests/apod.test.ts`: ใช้ JSON นี้เป็นข้อมูลทดสอบ
7. อัปเดต `README.md` และ `prompts.md`

## ขั้นที่ 7: Lazy load เมื่อเลื่อนหน้าจอ

> เพิ่ม lazy โหลดไปดู scroll แล้วค่อยโหลด

AI แก้ไข:

1. `src/utils/date.ts`: เพิ่ม `splitRange()` แบ่งเดือนเป็นช่วงละ 8 วัน
2. `src/composables/useLazyApod.ts` (ใหม่): โหลดข้อมูลทีละช่วงด้วย `start_date`/`end_date` ของช่วงนั้น และยกเลิก request เก่าเมื่อเปลี่ยนเดือน
3. `src/components/InfiniteSentinel.vue` (ใหม่): ใช้ `IntersectionObserver` ตรวจว่าผู้ใช้เลื่อนมาใกล้ท้ายรายการ (ล่วงหน้า 400px) แล้วสั่งโหลดช่วงถัดไป
4. `ApodListView.vue`:
   - แสดงข้อความ "โหลดแล้ว x / y วัน"
   - แสดง "กำลังโหลดเพิ่ม…" ระหว่างโหลด
   - แสดง "แสดงครบทั้งเดือนแล้ว" เมื่อโหลดครบ
   - ถ้าจอสูงจนเห็นท้ายรายการตั้งแต่แรก จะโหลดต่อจนเต็มจอเอง
5. `ApodCard.vue`: รูปใช้ `loading="lazy"` แสดง skeleton shimmer ระหว่างรอ และค่อย ๆ fade-in เมื่อโหลดเสร็จ
6. เพิ่ม unit test ของ `splitRange()`

<!-- ถ้าใช้ prompt เพิ่มเติมเพื่อแก้ไข/ปรับปรุง ให้เพิ่มเป็นขั้นถัดไปด้านล่าง -->
