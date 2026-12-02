# Rojek Evde — Metin Düzeltme Notu (MVP, 30 Kas 2026)

Kaynak: `~/workspace/herodot-prototip/icerik/rojek-evde.json` (5 chapter, TR+EN+ES).
Kural: hikâye, karakterler ve uzunluk aynı kalır; sadece döngü / tekrar / sıra bozukluğu düzeltilir.

## Bölüm 1 — "Sabah ve Kayıp Top" (BÜYÜK DÜZELTME, 3 dilde)
**Sorun:** Sabah rutini döngüye girmiş — banyo → kahvaltı (ekmek, çay, peynir) → pencere/bahçe → TEKRAR banyo (diş fırçalama, pijama katlama) → TEKRAR kahvaltı (reçel, süt). Rojek iki kahvaltı yapıyor, iki kez banyoya gidiyor, pijamasını merdivenden indikten sonra katlıyor.
**Düzeltme (düzeltilmiş TR sırası):** uyan → banyo (yüz yıkama + diş fırçalama, tek sefer) → pijamayı katla + giyin → merdivenden in → TEK kahvaltı (reçel, peynir, çay, süt) → pencere/bahçe → ayakkabıları giy, topu ara → kapıya koş, final.
- TR: `~/workspace/herodot-test/rojek-ch1-fixed-tr.txt` (Burhan'a teslim edilmiş düzeltilmiş metin, aynen alındı). "Bugün işler yolunda" cümlesi düştü — pijama sahnesine bağlıydı, yeni sırada yeri yok.
- EN: aynı sıraya göre yeniden yazıldı (iki kahvaltı / iki banyo kaldırıldı).
- ES: aynı sıraya göre yeniden yazıldı.

## Bölüm 2 — "Bahçede Arama" (DEĞİŞİKLİK YOK)
Tek bahçe araması; üç kırmızı yanılgı (çiçek, elma, tüy) sırayla geliyor, sıra düzgün. "Ağaçta elma var, çiçeklerde çiçek var" cümlesi çocuksu ama tutarlı — dokunulmadı.

## Bölüm 3 — "Mutfakta Kedi" (DEĞİŞİKLİK YOK)
Sıra düzgün: mutfak → sepet → hamur topu → kedi sepete bakıyor → baba geliyor → en sıcak yer sorusu → sepet ipucu. Döngü yok.

## Bölüm 4 — "En Sıcak Saklanma Yeri" (DEĞİŞİKLİK YOK)
Sıra düzgün: soba → battaniye → "en sıcak şey nedir?" → ekmek sepeti → çaydanlık → fırın (baba durduruyor) → çamaşır sepeti → kediyi izle → bezi kaldır. Döngü yok.

## Bölüm 5 — "Top Bulundu" (KÜÇÜK DÜZELTME, 3 dilde)
**Sorun:** Akşam yemeği sahnesinde gereksiz tekrar — "Birlikte ekmek ve çorba yediler" dendikten iki cümle sonra "Yemekte çorba vardı" tekrar ediyor.
**Düzeltme:** Tek cümle çıkarıldı (hikâye ve uzunluk etkilenmedi):
- TR: "Yemekte çorba vardı." çıkarıldı.
- EN: "At dinner there was soup." çıkarıldı.
- ES: "En la cena había sopa." çıkarıldı.

## Sonuç
- Düzeltilmiş metinler: `herodot-mvp/text/rojek-evde/chapter-N.<tr|en|es>.txt` (15 dosya)
- Seslendirme bu metinlerden yapılır; eski döngülü metin hiçbir yerde kullanılmaz.

## TTS geçici çözümü — İspanyolca "Rojek se acercó" cümlesi (30 Kas 2026)
**Sorun:** Bölüm 3 ve 4 İspanyolca (es/3, es/4) TTS backend'inde arka arkaya düştü ("backend stopped partway" / "refused"). İkiye bölerek daraltıldı: suçlu tek cümle — **"Rojek se acercó a la cesta."** Tek başına da reddediliyor. "Mırnav" değil (Mırnav'lı cümleler geçti). "Se acercó a la cesta." (Rojek'siz) geçiyor, "Rojek se acercó." geçmiyor, "Rojek caminó hasta la cesta." geçiyor — tetikleyici "Rojek se acercó" birleşimi (backend dil algısı takılıyor).
**Düzeltme:** Her iki bölümde de cümle **"Rojek caminó hasta la cesta."** oldu (anlam aynı: sepete doğru yürüdü). Hikâye ve uzunluk değişmedi. Bu değişiklik sadece seslendirme metninde — PWA'da chapter metni gösterilmediği için kullanıcıya yansıyan bir metin farkı yok.
- chapter-3.es.txt ve chapter-4.es.txt güncellendi; es/3 (162,55 sn) ve es/4 (159,07 sn) bu hâliyle başarıyla üretildi.

## 2026-12-01 — Bölüm 2 sonu yeniden yazıldı (Burhan'ın "saçmalamış" tespiti)
- Sorun: "Ağaçta elma var, çiçeklerde çiçek var, ama top yok" (boş totoloji); kuşun ipucu (ağaçtaki kırmızı şey) zaten bulunan elmaya çıkıyor, ipucu boşa düşüyor; kuş nedensiz eve uçuyor; "Ev bazen insana fısıldar" hazırlıksız geliyor; kuşa aynı soru iki kez soruluyor.
- Yeni son (3 dilde de aynı kurgu): kuş eve işaret ediyor ("Burada! Buraya bak!"), Rojek annesine düzgün özet veriyor, anne sadece "O zaman mutfağa bak bakalım" diyor, bölüm mutfağa merakla yürürken bitiyor. 3. bölümün mutfak açılışıyla uyumlu.
- Yeni süreler: TR 163.5 sn, EN 201.8 sn, ES 151.6 sn (Aria ile yeniden seslendirildi).
- Not: EN bölüm 2 (3 dk 22 sn) ve EN bölüm 3 (4,3 dk) 2-3 dk format hedefinin üstünde — metin kısaltma kararı Burhan'da.
- Bölüm 3-5 satır satır okundu, temiz: 3'te Mırnav'ın sepete bakışı + "en sıcak yer" sorusu, 4'te "Bir, iki, üç!" sayımı, 5'te topun ekmeklerin yanında çıkışı ve "yardım istemek de bir marifettir" — hepsi birbirine bağlanıyor.

## 2026-12-01 — 5 bölüm ders haritasıyla yeniden yazıldı (Burhan onayı)
- Karar: metinler daha öğretici + daha kısa. Her bölüm tek ders, ders sahnede gösteriliyor, sonda ahlak cümlesi yok.
- B1 "Her şeyin bir yeri var": sabah düzeni korundu; EKLENDİ: topun kaybına sebep — Rojek dün akşam topu mutfakta bırakmış, yerine koymamış. Pijamayı düzgün katlaması ile topu ortada bırakması arasındaki karşıtlık dersi gösteriyor.
- B2 "Benzemek aynı olmak değildir": kırmızı yanlış alarm ikiye indi (çiçek + elma; tüy sahnesi çıktı). "Kırmızı olmak yetmiyor" Rojek'in kendi düşüncesi olarak sahnede. SON 1 Ara düzeltmesindeki haliyle aynen korundu (kuş eve işaret ediyor, "O zaman mutfağa bak bakalım").
- B3 "İpuçlarını takip et": mutfak + Mırnav'ın sepete bakışı + hamurdan top + babanın "Topun en çok nereyi severdi?" sorusu korundu; çaydanlık/kedi sürtünmesi gibi dolgu sahneler çıktı.
- B4 "Düşünerek ara": en sıcak yer akıl yürütmesi + fırın kapağı uyarısı + "Bir, iki, üç!" sayımı + "Acaba top muydu?" kancası korundu; kedi betimlemesi tekrarı ve babanın ikinci sayımı çıkarıldı.
- B5 "Yardım istemek marifettir + topu yerine koymak": "Yardım istemek de bir marifettir" ve babanın çocukluk hikâyesi korundu; EKLENDİ: topun sepete nasıl girdiği açıklandı (dün akşam yuvarlanmış, sabah anne ekmekleri üstüne koymuş) ve kapanış "Bundan sonra topum hep burada uyuyacak" — 1. bölümle halka tamamlandı.
- ES tuzağı: "acercarse" hiçbir metinde kullanılmadı.
- Yeni süreler (sn): TR [72.5, 131.6, 146.4, 100.5, 104.0] toplam 555.0 (eski 744.7, -190 sn); EN [73.9, 110.0, 124.4, 95.4, 101.1] toplam 504.8 (eski 847.8, -343 sn); ES [83.1, 105.3, 141.2, 87.5, 95.6] toplam 512.7 (eski 714.8, -202 sn).
- NOT — TTS hızı çalışmadan çalışmaya değişiyor: aynı TR bölüm 2 metni ilk seslendirmede 192.3 sn, tekrar seslendirmede 131.6 sn çıktı; EN bölüm 2 de ilk denemede geçici hatayla yarıda kaldı, tekrarı 110.0 sn. Süreler o anki dosyaların ölçümüdür; metin kısalması + hız değişimi birlikte etki etti. TR bölüm 3 (146.4 sn) sınıra yakın.

## 2026-12-01 — Draft-v2 yayında (Burhan 16:24'te onayladı)
- 5 bölüm × TR/EN/ES, hepsi ≤600 karakter, bölüm başına max 1 dk. Dersler hem sahnede hem açıkça söyleniyor.
- Süreler (ölçülen): TR 42.6 / 33.2 / 45.4 / 47.3 / 42.1 sn; EN 37.8 / 54.0 / 38.7 / 40.7 / 34.8 sn; ES 39.9 / 40.3 / 47.2 / 42.9 / 39.3 sn. Toplam TR ~3,5 dk, EN ~3,4 dk, ES ~3,5 dk.
- QC (süre + tepe + transkript): 14/15 PASS. Tek FAIL: EN bölüm 2 — iki denemede de aynı geçişte ("Rojek ran home") döngüye giriyor, ~17 sn uydurma ("They found a red ball on the bench below the kitchen window." tekrarı); kaynak cümlelerin hepsi okunmuş, düşen yok. En iyi deneme (54.0 sn) yayında, sorun raporda işaretli.
- Tepe notları: TR bölüm 5 (0.985), ES bölüm 2 (0.964), ES bölüm 4 (0.984), ES bölüm 5 (0.983) — 0.99 eşiğinin altında ama sınırda.
- Kural: her seslendirme yayınlanmadan önce transkriptle metne karşı kontrol edilir.
