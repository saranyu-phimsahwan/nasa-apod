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
- **Lazy load (infinite scroll)**: ไม่โหลดทั้งเดือนในครั้งเดียว แต่แบ่งเดือนเป็น **3 ก้อนเท่า ๆ กัน** (เช่น 31 วัน = 11+10+10) โหลดก้อนแรกก่อน แล้วโหลดก้อนถัดไปเมื่อ**ผู้ใช้เลื่อนหน้าจอ**ลงมาใกล้ท้ายรายการ (ใช้ `IntersectionObserver`) ไม่ยิงก้อนถัดไปเองถ้ายังไม่ได้ scroll และมีปุ่ม "โหลดเพิ่ม" สำหรับรายการที่สั้นจน scroll ไม่ได้ (APOD API ไม่มีพารามิเตอร์ `limit`/`page` จึงแบ่งด้วย `start_date`/`end_date`) รูปโหลดแบบ `loading="lazy"` พร้อม skeleton และ fade-in
- Cache ผลลัพธ์ในหน่วยความจำ (ไม่เรียก API ซ้ำ) และยกเลิก request เก่าเมื่อเปลี่ยนเดือนเร็ว ๆ
- มีสถานะ loading, error (พร้อมปุ่มลองใหม่ และข้อความเฉพาะกรณี rate limit / key ผิด) และ responsive บนมือถือ
- **จัดการข้อมูลที่ API ส่งมาไม่สมบูรณ์** (ดูหัวข้อด้านล่าง)
- มี unit test (Vitest) สำหรับ logic วันที่ สื่อ และการทำความสะอาดข้อมูล

## การจัดการข้อมูลที่ไม่สมบูรณ์

API บางวันส่งข้อมูลที่ผิดปกติ เช่น ข้อมูลวันที่ 2026-09-26 (เก็บไว้ที่ `tests/fixtures/apod-2026-09-26.json`):

- `url` / `hdurl` เป็นโลโก้ NASA แทนภาพจริง และ `title` เป็น `"NASA Science"`
- `explanation` มีข้อความ `Tomorrow's picture: ...` และ tab ติดท้าย

ทุกรายการจึงผ่าน `normalizeApod()` (`src/utils/apod.ts`) ก่อนแสดงผล:

| ปัญหา | การแสดงผล |
| --- | --- |
| รูปเป็นโลโก้ | หน้ารายการแสดง "API ไม่ได้ส่งภาพของวันนี้มา" พร้อมป้าย ⚠; หน้ารายละเอียดแสดงกล่องเตือนพร้อมลิงก์ไปหน้าต้นฉบับบน apod.nasa.gov |
| ชื่อเรื่องทั่วไป | แจ้งในกล่องเตือน |
| ข้อความท้าย explanation | ตัดออกแล้วแสดง "ภาพของวันพรุ่งนี้" แยกต่างหาก และจัดช่องว่างใหม่ |
| ไม่มี copyright | แสดง "ไม่ระบุ (Public Domain)" |

หน้ารายละเอียดยังมีส่วน **"ดูข้อมูลดิบ (JSON)"** ให้ดูข้อมูลตามที่ API ส่งมาโดยไม่ผ่านการแก้ไข

## เริ่มใช้งาน

ต้องมี Node.js 20 ขึ้นไป

```bash
git clone https://github.com/<your-github-username>/<repo-name>.git
cd <repo-name>
npm install

cp .env.example .env
# ไม่ต้องมี API key ก็ใช้งานได้ (แหล่งหลัก science.nasa.gov ไม่ใช้ key)
# ถ้าอยากให้ตัวสำรอง api.nasa.gov ทำงานได้ดี ให้แก้ VITE_NASA_API_KEY (สมัครฟรีที่ https://api.nasa.gov/)

npm run dev        # เปิด http://localhost:5173
```

key ใช้เฉพาะตัวสำรอง `api.nasa.gov` ถ้าไม่ตั้งค่าจะใช้ `DEMO_KEY` ซึ่งจำกัดจำนวนครั้งที่เรียกได้

### Environment variables

| ตัวแปร | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
| --- | --- | --- | --- |
| `VITE_APOD_SOURCE` | ไม่ | `auto` | แหล่งข้อมูล: `auto` = ใช้ science.nasa.gov ก่อน ถ้าล้มเหลวถอยกลับไป api.nasa.gov, `wp` = เฉพาะ science.nasa.gov, `legacy` = เฉพาะ api.nasa.gov |
| `VITE_APOD_WP_URL` | ไม่ | `https://science.nasa.gov/wp-json/wp/v2/apod-basic` | ปลายทางแหล่งใหม่ (ชี้ไปที่ proxy/แคชของตัวเองได้ ต้องรองรับ `{url}/YYMMDD`) |
| `VITE_NASA_API_KEY` | ไม่ (เฉพาะตัวสำรอง) | `DEMO_KEY` | API key จาก https://api.nasa.gov/ |
| `VITE_APOD_BASE_URL` | ไม่ | `https://api.nasa.gov/planetary/apod` | ปลายทางของ APOD API เดิม (ตัวสำรอง) เปลี่ยนได้โดยไม่ต้องแก้โค้ด (เช่น ชี้ไปที่ backend proxy) |

ไฟล์ `.env` อยู่ใน `.gitignore` จึงไม่ถูก push ขึ้น GitHub มีเพียง `.env.example` ไว้เป็นตัวอย่าง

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

> หมายเหตุด้านความปลอดภัย: `BASE_URL` เป็น URL สาธารณะของ NASA จึงไม่ต้องซ่อน ส่วน API key ไม่ถูก commit ขึ้น git แต่เพราะแอปนี้เป็น frontend ล้วน key จะยังมองเห็นได้ใน browser ตอนใช้งาน (ปกติสำหรับ NASA key ที่ฟรีและไม่มีสิทธิ์พิเศษ) ถ้าต้องการซ่อน key ทั้งหมด ให้ทำ backend proxy แล้วตั้ง `VITE_APOD_BASE_URL` ให้ชี้ไปที่ proxy นั้น

## โครงสร้างโปรเจกต์

```
src/
├── api/apod.ts              # เลือกแหล่งข้อมูล: science.nasa.gov ก่อน ถอยกลับไป api.nasa.gov ถ้าล้มเหลว
├── api/wp.ts                # แหล่งใหม่ science.nasa.gov/wp-json/wp/v2/apod-basic (เรียกรายวัน /YYMMDD) + cache
├── api/legacy.ts            # แหล่งเดิม api.nasa.gov (BASE_URL/KEY จาก .env) + cache + error handling
├── composables/useAsync.ts  # loading/error/data + ยกเลิก request เก่า
├── composables/useLazyApod.ts # lazy load ทีละช่วง (แบ่งเดือนเป็น 3 ก้อน) สำหรับหน้ารายการ
├── components/
│   ├── ApodCard.vue         # การ์ดในหน้ารายการ
│   ├── ApodMedia.vue        # แสดงรูป / วิดีโอ
│   ├── InfiniteSentinel.vue # ตรวจการเลื่อนถึงท้ายรายการ (IntersectionObserver)
│   ├── MonthPicker.vue      # เลือกปีและเดือน
│   └── StatusMessage.vue    # loading / error / empty
├── router/index.ts          # /  และ  /apod/:date
├── types/apod.ts            # type ของข้อมูล API
├── utils/wp.ts              # แปลงข้อมูล apod-basic (HTML, hdurl, วิดีโอ) ให้อยู่ในรูปแบบเดิมที่ UI ใช้
├── utils/apod.ts            # normalizeApod(): ทำความสะอาดข้อมูล, ตรวจรูป/ชื่อที่ผิดปกติ
├── utils/date.ts            # คำนวณช่วงวันที่ของเดือน, format วันที่ไทย
├── utils/media.ts           # แปลงลิงก์วิดีโอ, thumbnail
└── views/
    ├── ApodListView.vue     # หน้ารายการ
    └── ApodDetailView.vue   # หน้ารายละเอียด
tests/                       # unit tests (Vitest)
└── fixtures/                # ข้อมูลจริงจาก API ที่ใช้ทดสอบ
```

## ตัวอย่าง request

แหล่งหลัก (NASA ประกาศว่า api.nasa.gov/planetary/apod จะปิดบริการ):

```
GET https://science.nasa.gov/wp-json/wp/v2/apod-basic/220905?_fields=date,title,media_type,explanation,copyright,alt,permalink,hdurl,basic_html
```

endpoint นี้ไม่มีตัวกรองวันที่หรือ `limit` สำหรับรายการ (ได้ล่าสุดก่อน หน้าละไม่เกิน 25 และเมินพารามิเตอร์ `date`/`start_date`/`end_date`) แต่รองรับ `per_page` + `page` แอปจึงคำนวณลำดับของแต่ละก้อนจากวันนี้แล้วดึงเป็นหน้า (ปกติ 1 request ต่อก้อน เดือนละไม่เกิน 3 ก้อน ตามการ scroll) ส่วนหน้ารายละเอียดเรียกรายวัน (`YYMMDD`) ฟิลด์ `url` เป็นลิงก์หน้าเว็บ ส่วนรูปจริงอยู่ที่ `hdurl` (ย่อขนาดได้ด้วย `?w=`) และ URL วิดีโออยู่ใน `basic_html`

ตัวสำรอง:

```
GET https://api.nasa.gov/planetary/apod?api_key=KEY&start_date=2022-09-01&end_date=2022-09-30&thumbs=true
GET https://api.nasa.gov/planetary/apod?api_key=KEY&date=2022-09-05&thumbs=true
```
