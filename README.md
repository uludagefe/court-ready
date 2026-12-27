# Court Ready

Next.js App Router ile geliştirilmiş 3 haftalık atletik fitness & tenis hazırlığı takip uygulaması.

## Yerel geliştirme

Node.js 22 önerilir.

```bash
npm install
npm run dev
```

`http://localhost:3000` üzerinden aç. Test: `npm test`. Statik çıktı: `npm run build` (out/).

## GitHub Pages deploy

1. Bu klasörü yeni bir GitHub reposuna push et (varsayılan dal: main).
2. Repo > Settings > Pages > Build and deployment > Source: **GitHub Actions**.
3. Actions > Deploy Court Ready to GitHub Pages > Run workflow. Her main push sonraki deploy'u tetikler.

Next.js config, GitHub Actions içinde repo ismine göre basePath ayarlar. GitHub Pages statik hosting olduğundan API/backend yoktur. Antrenman verileri yerel tarayıcıda saklanır; cihazlar arasında senkronize edilmez. Ayarlardan JSON yedeği alıp başka cihazda içe aktarabilirsin. Genel site kodu yayımlanır, kişisel kayıtlar repo veya hosting'e gönderilmez.

## Yapı

- app/page.jsx: React kullanıcı arayüzü
- lib/training.mjs: program, tarih işlemleri, kayıt ve istatistikler
- test/: Node.js birim testleri
- .github/workflows/pages.yml: build ve Pages deploy
