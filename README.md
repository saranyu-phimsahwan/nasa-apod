# 🔭 NASA APOD Explorer

เว็บแอปสำหรับดู **NASA Astronomy Picture of the Day (APOD)** รายเดือน เลือกปีและเดือนได้ แสดงรายการพร้อมรูป และกดเข้าดูรายละเอียดของแต่ละวันได้

เขียนด้วย **Vue 3 + TypeScript + Vite + Vue Router**

> 🌐 Demo: `https://<your-github-username>.github.io/<repo-name>/`
> 🎥 Video: `<ลิงก์วิดีโอ demo>`

## ฟีเจอร์

- **หน้ารายการ**: เลือก **ปี** และ **เดือน** (หรือกดปุ่ม ‹ › เพื่อเลื่อนทีละเดือน) แล้วดึงข้อมูลด้วย `start_date` / `end_date` ของเดือนนั้น แสดงเป็นการ์ดที่มีรูป วันที่ ชื่อเรื่อง และคำอธิบายย่อ
- **หน้ารายละเอียด**: แสดงข้อมูล **ทุกฟิลด์** ที่ API ส่งมา (`date`, `title`, `explanation`, `copyright`, `media_type`, `service_version`, `url`, `hdurl`, `thumbnail_url`) พร้อมรูปขนาดใหญ่ (กดเพื่อเปิดภาพ HD) และปุ่มไปวันก่อนหน้าหรือวันถัดไป
- รองรับวันที่เป็น **วิดีโอ** (YouTube/Vimeo ใช้ iframe; การ์ดแสดง thumbnail พร้อมป้าย "วิดีโอ")
- จัดการช่วงวันที่ให้ถูกต้อง: APOD เริ่ม **16 มิ.ย. 1995** และ `end_date` ของเดือนปัจจุบันจะไม่เกินวันนี้
- เก็บปีและเดือนไว้ใน URL (`#/?year=2022&month=9`) จึงแชร์ลิงก์ได้ และกด back แล้วกลับมาเดือนเดิม
- Cache ผลลัพธ์ในหน่วยความจำ (ไม่เรียก API ซ้ำ) และยกเลิก request เก่าเมื่อเปลี่ยนเดือนเร็ว ๆ
- มีสถานะ loading, error (พร้อมปุ่มลองใหม่ และข้อความเฉพาะกรณี rate limit / key ผิด) และ responsive บนมือถือ
- มี unit test (Vitest) สำหรับ logic วันที่และสื่อ

## เริ่มใช้งาน

ต้องมี Node.js 20 ขึ้นไป

```bash
git clone https://github.com/<your-github-username>/<repo-name>.git
cd <repo-name>
npm install

cp .env.example .env
# แก้ VITE_NASA_API_KEY ใน .env เป็น key ของคุณ (สมัครฟรีที่ https://api.nasa.gov/)

npm run dev        # เปิด http://localhost:5173
```

ถ้าไม่ตั้งค่า key แอปจะใช้ `DEMO_KEY` ซึ่งจำกัดจำนวนครั้งที่เรียกได้

| คำสั่ง | ทำอะไร |
| --- | --- |
| `npm run dev` | รัน dev server |
| `npm run build` | type-check + build ไปที่ `dist/` |
| `npm run preview` | เปิดดูผลจากการ build |
| `npm test` | รัน unit test |

## Deploy ขึ้น GitHub Pages

มี workflow `.github/workflows/deploy.yml` เตรียมไว้แล้ว

1. push ขึ้น branch `main`
2. ที่ repo ไปที่ **Settings → Pages → Source** เลือก **GitHub Actions**
3. ที่ **Settings → Secrets and variables → Actions** เพิ่ม secret ชื่อ `NASA_API_KEY`
4. workflow จะ test, build และ deploy ให้อัตโนมัติ เว็บจะอยู่ที่ `https://<username>.github.io/<repo-name>/`

> หมายเหตุ: แอปนี้เป็น frontend ล้วน API key จึงถูกฝังใน JS ที่ build ออกมา (ปกติสำหรับ NASA key ที่เป็นแบบฟรีและไม่มีสิทธิ์พิเศษ)

## โครงสร้างโปรเจกต์

```
src/
├── api/apod.ts              # เรียก NASA APOD API + cache + error handling
├── composables/useAsync.ts  # loading/error/data + ยกเลิก request เก่า
├── components/
│   ├── ApodCard.vue         # การ์ดในหน้ารายการ
│   ├── ApodMedia.vue        # แสดงรูป / วิดีโอ
│   ├── MonthPicker.vue      # เลือกปีและเดือน
│   └── StatusMessage.vue    # loading / error / empty
├── router/index.ts          # /  และ  /apod/:date
├── types/apod.ts            # type ของข้อมูล API
├── utils/date.ts            # คำนวณช่วงวันที่ของเดือน, format วันที่ไทย
├── utils/media.ts           # แปลงลิงก์วิดีโอ, thumbnail
└── views/
    ├── ApodListView.vue     # หน้ารายการ
    └── ApodDetailView.vue   # หน้ารายละเอียด
tests/                       # unit tests (Vitest)
```

## ตัวอย่าง request

```
GET https://api.nasa.gov/planetary/apod?api_key=KEY&start_date=2022-09-01&end_date=2022-09-30&thumbs=true
GET https://api.nasa.gov/planetary/apod?api_key=KEY&date=2022-09-05&thumbs=true
```
