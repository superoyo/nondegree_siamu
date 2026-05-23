# ระบบลงทะเบียน Siam U

ระบบลงทะเบียนพร้อม Dashboard หลังบ้าน เก็บข้อมูล ชื่อ-อีเมล-เบอร์โทร

## ฟีเจอร์

- 📝 หน้าฟอร์มลงทะเบียน (ดีไซน์โทนสว่างสดใส)
- 📊 Dashboard หลังบ้าน พร้อมกราฟสรุปข้อมูล
  - สถิติรวม, วันนี้, 7 วัน, 30 วัน
  - กราฟยอดลงทะเบียนรายวัน (14 วันย้อนหลัง)
  - กราฟโดเมนอีเมล Top 5
  - กราฟช่วงเวลาที่ลงทะเบียน 24 ชม.
  - รายการล่าสุด + ตารางค้นหา
- 🔐 ป้องกัน Admin ด้วย Basic Auth
- 💾 เก็บข้อมูลใน SQLite
- 📤 Export CSV รองรับภาษาไทย

## Tech Stack

- Node.js + Express
- better-sqlite3
- Chart.js (CDN)
- ฟอนต์ Inter + Noto Sans Thai

## การติดตั้ง

```bash
npm install
npm start
```

เปิดเบราว์เซอร์ที่:
- ฟอร์ม → http://localhost:3001/form.html
- Admin → http://localhost:3001/admin
  - User: `admin`
  - Pass: `admin1234`

## ปรับ User/Password Admin

```bash
ADMIN_USER=myuser ADMIN_PASS=mypass npm start
```
