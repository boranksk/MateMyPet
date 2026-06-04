# MateMyPet 🐾

Tinder/Bumble tarzı evcil hayvan eşleştirme uygulaması. Evcil hayvan sahipleri diğer hayvanları kaydırarak çift arayabilir, eşleşip sohbet edebilir ve buluşma ayarlayabilir.

## Tech Stack

- **React Native + Expo** SDK 56, TypeScript strict
- **Supabase** — Auth, PostgreSQL, Storage, Realtime
- **React Navigation v6** — Stack + Bottom Tabs
- **Reanimated 3 + Gesture Handler** — Swipe kartları
- **Zustand** — Global state
- **i18next** — TR/EN çoklu dil
- **NativeWind v4** — TailwindCSS for RN

## Kurulum

### 1. Bağımlılıkları yükle

```bash
npm install
```

### 2. Ortam değişkenleri

`.env` dosyası zaten oluşturulmuştur. İçeriği:

```env
EXPO_PUBLIC_SUPABASE_URL=https://bmmzznpsxrkjpnbytzjh.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon_key>
```

### 3. Supabase ayarları

Supabase Dashboard üzerinden:

1. **SQL Editor** → `supabase/migrations/001_initial.sql` dosyasını çalıştır
2. **Storage** → Şu bucket'ları oluştur (public):
   - `pet-photos`
   - `avatars`
   - `chat-images`
   - `vet-certificates` (private)
3. **Authentication** → Email/Password sign-in'i aktif et

### 4. Uygulamayı başlat

```bash
# Expo Go ile (fiziksel cihaz)
npm start

# Android emülatör
npm run android

# iOS simülatör (Mac gerekir)
npm run ios
```

## Proje Yapısı

```
src/
├── api/          # Supabase API katmanı
├── components/   # Yeniden kullanılabilir bileşenler
│   ├── cards/    # Swipe kartları
│   ├── chat/     # Chat bileşenleri
│   └── common/   # Ortak UI bileşenleri
├── hooks/        # Custom React hooks
├── i18n/         # Çeviri dosyaları (TR/EN)
├── navigation/   # React Navigation yapısı
├── screens/      # Ekranlar
│   ├── auth/     # Onboarding, Login, Signup
│   ├── main/     # Discover, Matches, Chat, Profile
│   ├── shared/   # PetDetail, Filters, Paywall, Settings
│   └── wizard/   # Evcil hayvan ekleme sihirbazı
├── store/        # Zustand state stores
├── theme/        # Renkler, tipografi, boşluklar
├── types/        # TypeScript tipleri
└── utils/        # Yardımcı fonksiyonlar
```

## Ana Özellikler

- **Auth Flow**: Onboarding → Kayıt/Giriş → Pet Wizard → Ana Ekran
- **Pet Wizard**: 5 adımlı evcil hayvan profili oluşturma
- **Discover**: Tinder tarzı kart yığını, gesture animasyonlar
- **Matches**: Eşleşme listesi, mesajlaşma
- **Chat**: Gerçek zamanlı mesajlaşma (Supabase Realtime), fotoğraf, buluşma planı
- **Profile**: Profil yönetimi, premium abonelik, ayarlar

## Premium Abonelik (RevenueCat - TODO)

`src/screens/shared/PaywallScreen.tsx` içindeki `handlePurchase` fonksiyonunda RevenueCat entegrasyonu için `TODO` yorum satırı var. RevenueCat SDK'sını ekleyip gerçek satın alma işlemlerini bu fonksiyonda gerçekleştir.

## Responsive Tasarım

`src/hooks/useResponsive.ts` — Her ekranda kullanılmalı:

```typescript
const { isTablet, wp, hp, rs } = useResponsive();
```

- **wp(%)** — Genişlik yüzdesi
- **hp(%)** — Yükseklik yüzdesi  
- **rs(size)** — Responsive font scale
- Tablet: ≥768px, iki sütun layout

## Geliştirme Notları

- `any` tipi kullanmak yasak — strict mode açık
- Tüm kullanıcı metinleri `i18n` üzerinden geçmeli
- Her ekranda loading/error/empty state yönetilmeli
- Swipe animasyonları `useSharedValue + withSpring` kullanmalı
