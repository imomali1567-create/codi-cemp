# Codi Cemp — IT O'quv Markazi

Zamonaviy IT ta'lim platformasi va o'quv markazi boshqaruv tizimi (**React + Vite**).

## Asosiy imkoniyatlar

- **5 ta asosiy sahifa (Landing Page):**
  1. Bosh sahifa
  2. Kurslar sahifasi (filtr, qidiruv, dastur tafsilotlari, ro'yxatdan o'tish)
  3. Coinshop (talabalar uchun Codi Coin mukofot do'koni)
  4. Biz haqimizda (kampus, mentorlar, hamkor kompaniyalar)
  5. Bog'lanish (filiallar, ariza yuborish shakli)
- **Admin Panel (Sidebar navigatsiya bilan 5 ta bo'lim):**
  1. Bosh sahifa (analitika, daromad grafigi, tezkor ko'rsatkichlar)
  2. Kurslar ro'yxati (qo'shish, tahrirlash, holatni o'zgartirish, o'chirish)
  3. Guruhlar ro'yxati (jadval, mentorlar, sig'im, yangi guruh)
  4. O'quvchilar ro'yxati (coin berish, davomat, qidiruv, yangi o'quvchi)
  5. To'lovlar (Payme / Click / Naqd / Karta, holat nazorati, yangi to'lov)
- **3 ta asosiy qayta ishlatiladigan komponent:** `Header.jsx`, `Footer.jsx`, `ProductCard.jsx`
- **Dark Mode / Light Mode:** `localStorage` orqali saqlanadigan ikki xil mavzu (gradientsiz, toza arxitektura dizayni)
- **4 ta til:** `UZ` (O'zbekcha), `RU` (Русский), `EN` (English), `IT` (Italiano)
- **Favorites (Izbranniy):** Kurslar va Coinshop mahsulotlarini saqlash va yon panelda boshqarish
- **Kirish (Login / Parol):** `salom` / `0000`

## Lokal ishga tushirish

```bash
npm install
npm run dev
```

## GitHub va Vercel'ga joylash

### 1. GitHub'ga yuklash

```bash
git init
git add .
git commit -m "feat: initial Codi Cemp IT academy platform"
git branch -M main
git remote add origin https://github.com/<username>/codi-cemp.git
git push -u origin main
```

### 2. Vercel'ga deploy qilish

`vercel.json` SPA marshrutlash va Vite build sozlamalari bilan tayyorlangan:

```bash
npm i -g vercel
vercel --prod
```

Yoki Vercel Dashboard orqali **Import Git Repository** tugmasini bosib GitHub repozitoriyni ulang — framework avtomatik ravishda **Vite** sifatida aniqlanadi.
