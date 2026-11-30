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

<!-- ถ้าใช้ prompt เพิ่มเติมเพื่อแก้ไข/ปรับปรุง ให้เพิ่มเป็นขั้นถัดไปด้านล่าง -->
