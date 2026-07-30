# MateMyPet — Design System

Kaynak: Google Stitch tasarımları. Bu dosya, ekranları revize ederken referans alınacak tasarım sistemini tutar. Yeni ekran görüntüleri geldikçe güncellenir.

## Renkler

| Rol | Hex |
|---|---|
| Primary | `#FF6B6B` |
| Secondary | `#4ECDC4` |
| Tertiary | `#FFE66D` |
| Neutral | `#1A1A2E` |

Her renk için açık/koyu tonlarda bir ramp (tint/shade) mevcut — buton state'leri (hover, disabled, pressed) ve arka plan varyasyonları için kullanılabilir.

## Tipografi

Font ailesi: **Plus Jakarta Sans** (tüm metin stilleri için)

| Stil | Kullanım |
|---|---|
| Headline | Başlıklar |
| Body | Gövde metni |
| Label | Etiketler, küçük UI metinleri |

## Bileşenler

### Butonlar
- **Primary** — dolgu Primary renk, beyaz metin
- **Secondary** — açık gri/nötr dolgu, koyu metin
- **Inverted** — koyu (Neutral) dolgu, açık metin
- **Outlined** — sadece kenarlık, transparan dolgu

### Pet Detail Ekranı (referans: Stitch screen `6252d4587c7a4e50b71053dffb17c5e1`)
- Fotoğraf tam genişlik, üstte geri/paylaş ikon butonları (yarı saydam koyu daire, beyaz ikon) overlay
- İsim + yaş + doğrulama rozeti ve tür/cins fotoğrafın üstünde (koyu gradient scrim üzerinde beyaz metin)
- Fotoğrafın altındaki içerik beyaz sheet olarak üstte negatif margin ile bindirilir (üst köşeler yuvarlak, `radius.xl`)
- Uyumluluk kartı: halka (ring) solda, faktör çubukları sağda, tek satırda
- Kişilik: arketip (personality_type) ayrı renkte (secondary) chip, kişilik etiketleri (personality_tags) primary tonda chip
- Sahibi: avatar + isim + şehir tek satırlık kart
- Sağlık: aşı/parazit bilgisi chip satırı + kısırlaştırma durumu ayrı "Durum" rozeti
- Galeri: 3 sütunlu kare thumbnail grid, son görselde "+N" overlay
- Alt sabit CTA: "Beğen" butonu (Primary dolgu, tam genişlik, pill shape, clay shadow)

### Alt Navigasyon
5 sekme: Discover, Stories, Matches, Contests, Profile (aktif sekme Primary renkte ikon+etiket).

### Discover Kartı (SwipeCard)
- Uyumluluk rozeti artık halka değil, pill: kalp ikonu + "%XX Uyumluluk" (kart sağ üst)
- İsim+yaş+doğrulama satırı, altında 🐾 ikonlu tür/cins satırı, 📍 mesafe satırı, kişilik etiket pilleri
- Acil (urgent) modda sol üstte kırmızı "⚡ ACİL" pulsing pill (`UrgentBadge`) — davranış aynı kaldı
- Pass/Superlike/Like aksiyon butonları kart altında (X kırmızı, yıldız altın, kalp Primary dolgu)

### Matches Ekranı
- Header'da sağ üstte ayarlar (Settings) ikonu eklendi
- Konuşma satırı: isim + saat aynı satırda, altında son mesaj önizlemesi (metin/📷 Fotoğraf/Buluşma Önerisi), okunmamışsa kalın metin + sağda Primary renkli nokta

### Pet Stories
- Pet adı yanında "Takip Et" pili (şu an sadece görsel, işlevsiz — takip sistemi backend'i ayrı bir iş)
- Alt satırda sahibi adı + "•" + göreli zaman (`Selin · 2s önce`)

### Diğer bileşenler
- **Search bar** — açık nötr arka plan, ikon + placeholder metin, yuvarlak köşeler
- **Nav bar / icon row** — dairesel ikon butonları, aktif durum Primary renkle vurgulanır
- **Progress/step bar** — ince, yuvarlak uçlu, renkli çubuklar (Primary/Secondary/Tertiary state göstergesi olarak)
- **Label chip / tag** — küçük ikon + metin, renkli arka plan (ör. Tertiary sarı, Primary kırmızı)
- **Icon action buttons** — dairesel, renkli arka plan (Primary/Secondary/Tertiary/kırmızı), beyaz ikon
