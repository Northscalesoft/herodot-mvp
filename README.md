# Herodot MVP — Rojek Evde (tek kitaplık PWA)

Statik PWA, backend yok. Supabase / auth / ödeme / Stripe bu MVP'de YOK.
Tek kitap: **Rojek ve Kayıp Top** (5 bölüm × TR/EN/ES).

## Çalıştırma (yerel)
```
cd herodot-mvp
python3 -m http.server 8931
# http://localhost:8931/index.html
```

## Yapı
- `index.html`, `app.js`, `styles.css` — Storytel kalıbı UI (ana sayfa, kitap detayı, mini bar + tam ekran oynatıcı)
- `data/book.json` — kitap verisi (başlık/açıklama/chapter başlıkları 3 dilde, süreler gerçek MP3 süresinden)
- `data/durations.json` — mutagen ile ölçülmüş süreler
- `audio/rojek-evde/<tr|en|es>/chapter-N.mp3` — 15 MP3, ses avocado_v2:MAI_01 (Aria)
- `text/rojek-evde/chapter-N.<tr|en|es>.txt` — düzeltilmiş seslendirme metinleri
- `covers/rojek-evde.jpg`, `icons/` — kapak + PWA ikonları
- `manifest.webmanifest`, `sw.js` — PWA; Range istekleri önbelleğe girmez (seek bozulmasın)
- `METIN-DUZELTME-NOTU.md` — bölüm 1 döngü düzeltmesi + bölüm 5 tekrarı + İspanyolca TTS geçici çözümü
- `screenshots/` — doğrulama ekran görüntüleri (390/768/1280)

## Özellikler
- Dil seçimi: bottom sheet + bayraklar; arayüz dili ve içerik dili ayrı. Oynatıcıda dil değişimi aynı chapter'dan devam eder.
- Kaldığın yerden devam (localStorage), otomatik devam, hız 0.75x–1.5x, ±15 sn, chapter indirme (çevrimdışı).
- Chapter satırına dokununca çalar (chapter başına play butonu yok).

## Yayın
YAYIN YOK — push yapılmadı, GitHub Pages açılmadı. Yayın kararı Burhan'ın.
