# Finance Tracker

Yıllık finans takip uygulaması. Her ayın her günü için 3 adet sayı girişi, aylık ve yıllık otomatik toplamlar.

## Özellikler

- 12 ay boyunca günlük takip (her gün 3 sayı alanı: 01/01 … 12/31)
- Sadece sayı girişi (number input)
- Her ayın sonunda o ayın tüm girişleri toplanır (aylık özet)
- Yıl sonunda 12 aylık toplam toplanır (yıllık toplam)
- Modern koyu tema arayüz
- Otomatik kaydetme
- Windows için Electron masaüstü uygulaması

## Kurulum

- Node.js (v18+)
- npm veya yarn

```bash
cd finance-tracker
npm install
npm start
```

## İndirme & Kurulum

### Hazır Sürümler
[**Releases**](../../releases) sayfasından en son sürümü indirebilirsiniz:
- **Finance-Tracker-Setup.exe** – Kurulum yapan sürüm (Önerilir)
- **Finance-Tracker-Portable.zip** – Kurulum gerektirmeyen taşınabilir sürüm

### Kaynaktan Derleme

Node.js (v18+) ile kendi sürümünüzü derleyebilirsiniz:

```bash
cd finance-tracker
npm install
npm run build:win
```

Derlenmiş dosyalar `dist/` klasöründe oluşur.

## Kullanım

1. Uygulamayı açın.
2. Üstteki yıl seçiciden yılı seçin.
3. Her gün için 3 alana sayı girin (örn. gelir/gider/kategori).
4. Aylık toplamlar her ay kartının başlığında otomatik güncellenir.
5. Yıllık toplam ve ortalama aylık üst özet alanında görünür.
6. Veriler otomatik kaydedilir.

## Dosya yapısı

- `main.js` – Electron ana process, dosyaya kaydetme/yükleme
- `preload.js` – IPC köprüsü
- `renderer.js` – Arayüz ve hesaplama mantığı
- `styles.css` – Stiller
- `index.html` – Ana sayfa
- `assets/` – İkonlar

## Android

Android sürümü için ileride Capacitor/Cordova entegrasyonu planlanıyor.

## Lisans

MIT
