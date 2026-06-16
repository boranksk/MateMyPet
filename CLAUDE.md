1. Think Before Coding
Don't assume. Don't hide confusion. Surface tradeoffs.

Before implementing:

State your assumptions explicitly. If uncertain, ask.
If multiple interpretations exist, present them - don't pick silently.
If a simpler approach exists, say so. Push back when warranted.
If something is unclear, stop. Name what's confusing. Ask.
2. Simplicity First
Minimum code that solves the problem. Nothing speculative.

No features beyond what was asked.
No abstractions for single-use code.
No "flexibility" or "configurability" that wasn't requested.
No error handling for impossible scenarios.
If you write 200 lines and it could be 50, rewrite it.
Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

3. Surgical Changes
Touch only what you must. Clean up only your own mess.

When editing existing code:

Don't "improve" adjacent code, comments, or formatting.
Don't refactor things that aren't broken.
Match existing style, even if you'd do it differently.
If you notice unrelated dead code, mention it - don't delete it.
When your changes create orphans:

Remove imports/variables/functions that YOUR changes made unused.
Don't remove pre-existing dead code unless asked.
The test: Every changed line should trace directly to the user's request.

4. Goal-Driven Execution
Define success criteria. Loop until verified.

Transform tasks into verifiable goals:

"Add validation" → "Write tests for invalid inputs, then make them pass"
"Fix the bug" → "Write a test that reproduces it, then make it pass"
"Refactor X" → "Ensure tests pass before and after"
For multi-step tasks, state a brief plan:

1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

# MateMyPet — CLAUDE.md

Tinder/Bumble tarzı bir evcil hayvan eşleştirme uygulaması. Evcil hayvan sahipleri, hayvanlarına çiftleşme partneri bulmak için profil oluşturup swipe edebilir, eşleşince sohbet açabilir ve buluşma planlayabilir.

## Proje Bilgileri

- **Platform:** React Native + Expo SDK 56
- **Dil:** TypeScript strict mode (zero `any`)
- **Çalışma dizini:** `C:\Users\Boran\Projects\MateMyPet`
- **Supabase Proje URL:** `https://bmmzznpsxrkjpnbytzjh.supabase.co`
- **Env dosyası:** `.env` → `EXPO_PUBLIC_SUPABASE_URL` + `EXPO_PUBLIC_SUPABASE_ANON_KEY`

## Expo Versiyonlama Kuralı

**CRITICAL:** Expo SDK 56 için her zaman `https://docs.expo.dev/versions/v56.0.0/` adresindeki dokümanlara bak. Genel/versiyonsuz Expo dokümanlarına güvenme; paket versiyonları değişmiş olabilir. Yeni bir Expo paketi eklemeden önce SDK 56 ile uyumlu versiyonu teyit et.

## Tech Stack

| Katman | Teknoloji |
|---|---|
| Framework | Expo SDK 56, React 19, React Native 0.85 |
| Navigasyon | React Navigation v7 (native-stack + bottom-tabs) |
| Animasyon | React Native Reanimated 4 + Gesture Handler 2 |
| State | Zustand 5 |
| Backend | Supabase (Auth, PostgreSQL, Storage, Realtime) |
| Stil | NativeWind v4 (Tailwind for RN) + manuel theme sistemi |
| i18n | i18next 26 + react-i18next 17 (TR varsayılan, EN ikincil) |
| İkonlar | lucide-react-native |
| Fotoğraf | expo-image 56, expo-image-picker 56 |
| Konum | expo-location 56 |
| Paylaşım | react-native-view-shot + expo-sharing |

## Proje Yapısı

```
src/
├── api/
│   ├── auth.ts, pets.ts, swipes.ts, messages.ts, storage.ts
│   ├── adoption.ts          # Sahiplendirme ilanları API
│   ├── lostPets.ts          # Kayıp hayvan ilanları API
│   └── contests.ts          # Yarışma API (vote RPC dahil)
├── components/
│   ├── cards/
│   │   ├── SwipeCard.tsx, SwipeCardStack.tsx, StampOverlay.tsx
│   │   ├── AdoptionCard.tsx        # Mavi/mor tema, "Sahiplen" butonu
│   │   └── LostPetCard.tsx         # Kırmızı alert tema, "Gördüm!" butonu
│   ├── chat/      # MessageBubble, MeetupCard, TypingIndicator
│   ├── common/
│   │   ├── Button, Badge, BottomSheet, EmptyState, LoadingSpinner, PetAvatar, ProgressBar
│   │   ├── UrgentBadge.tsx         # "⚡ ACİL" pulsing badge
│   │   ├── PremiumGate.tsx         # Premium içerik sarmalayıcı
│   │   └── BlurredCard.tsx         # Blur + kilit overlay
│   ├── contests/
│   │   ├── ContestCard.tsx         # Yarışma liste kartı
│   │   ├── EntryCard.tsx           # 2-kolon grid katılım kartı
│   │   ├── VoteButton.tsx          # Animasyonlu oy butonu (compact/full)
│   │   └── Leaderboard.tsx         # 🥇🥈🥉 sıralama tablosu
│   └── personality/  # PersonalityBadge
├── hooks/
│   ├── useAuth, usePets, useSwipe, useMatches, useMessages
│   ├── useLocation, useResponsive, useDailyLimits
│   ├── usePremium.ts        # isPremium, showPaywall, requirePremium
│   ├── useAdoption.ts       # listings, loading, load
│   ├── useLostPets.ts       # lostPets, loading, load
│   └── useContests.ts       # useContests() + useContestEntries()
├── i18n/          # i18next config + locales/tr.json + locales/en.json
├── navigation/    # RootNavigator, AuthNavigator, MainTabNavigator
├── screens/
│   ├── auth/      # SplashScreen, OnboardingScreen, LoginScreen, SignupScreen
│   ├── main/      # DiscoverScreen, MatchesScreen, ChatScreen, ProfileScreen
│   ├── shared/
│   │   ├── PetDetailScreen, FiltersScreen, PaywallScreen, SettingsScreen
│   │   ├── MeetupProposalModal, PersonalityTestScreen, PuppyPreviewModal
│   │   ├── SuccessStoriesScreen, CreateSuccessStoryScreen, CreateStoryScreen
│   │   ├── WhoLikedYouScreen       # Premium: seni beğenenleri gör
│   │   ├── UrgentModeModal         # Acil mod aktifleştir/kapat
│   │   ├── AdoptionListingScreen   # Sahiplendirme ilanları listesi
│   │   ├── AdoptionDetailScreen    # Sahiplendirme ilan detayı
│   │   ├── CreateAdoptionScreen    # Yeni ilan formu
│   │   ├── LostPetScreen           # Kayıp hayvan ilanları listesi
│   │   ├── LostPetDetailScreen     # Kayıp ilan detayı
│   │   ├── CreateLostPetScreen     # Yeni kayıp ilanı formu
│   │   ├── ReportSightingModal     # "Gördüm" bildirimi modal
│   │   ├── ContestsScreen          # Yarışma listesi
│   │   ├── ContestDetailScreen     # Yarışma detayı + oy verme
│   │   └── SubmitEntryScreen       # Yarışmaya katılım formu
│   └── wizard/    # PetWizardScreen + steps/ (Step1Basic–Step5Owner)
├── store/
│   ├── authStore, petStore, matchStore, uiStore
│   └── premiumStore.ts      # isPremium, tier ('none'|'premium'|'breeder_pro')
├── theme/         # colors.ts, typography.ts, spacing.ts, index.ts
├── types/
│   ├── database.ts          # Pet (+ is_urgent/urgent_*), AdoptionListing, LostPet, Contest, ContestEntry
│   └── app.ts               # RootStackParamList (tüm rotalar dahil)
└── utils/         # date.ts, distance.ts, image.ts, validation.ts, personality.ts, shareProfile.ts
supabase/
├── migrations/001_initial.sql       # Temel tablolar
├── migrations/002_ai_features.sql   # AI özellik tabloları
├── migrations/003_social_features.sql  # Stories, success_stories + RPC sayaçlar
├── migrations/004_modes_premium.sql # pets: is_urgent kolonları; adoption_listings; lost_pets
└── migrations/005_contests.sql      # contests, contest_entries, contest_votes + RPC
```

## Veritabanı Şeması (Supabase)

**Temel tablolar:** `users`, `pets`, `swipes`, `matches`, `messages`, `meetups`, `daily_limits`

**Eklenen tablolar (migration 003-005):**
- `pet_stories` — TikTok tarzı hikayeler
- `success_stories` — Yavru haberleri
- `adoption_listings` — Sahiplendirme ilanları (status: active/adopted/closed)
- `lost_pets` — Kayıp hayvan ilanları (status: lost/found/closed)
- `contests` — Aylık yarışmalar (status: upcoming/submissions/voting/ended)
- `contest_entries` — Yarışma katılımları (UNIQUE contest_id+pet_id)
- `contest_votes` — Oylar (UNIQUE entry_id+user_id)

**pets tablosuna eklenen kolonlar:**
- `is_urgent BOOLEAN DEFAULT FALSE`
- `urgent_activated_at TIMESTAMPTZ`
- `urgent_expires_at TIMESTAMPTZ`

**RPC fonksiyonlar:** `increment_story_likes`, `decrement_story_likes`, `increment_story_views`, `increment_success_story_likes`, `decrement_success_story_likes`, `increment_entry_votes`, `decrement_entry_votes`

**RLS:** Tüm tablolarda aktif.

**Storage Bucket'ları** (hepsi public):
- `pet-photos` — pet fotoğrafları, adoption fotoğrafları, contest fotoğrafları
- `pet-stories` — hikaye medyaları
- `success-story-photos` — başarı hikayesi fotoğrafları
- `avatars`, `chat-images` (public), `vet-certificates` (private)

## Navigasyon Akışı

```
Splash → Onboarding (yasal disclaimer son slide'da) → Login/Signup
  → (Pet yoksa) PetWizard (5 adım)
  → Main (Bottom Tabs: Discover | Matches | Profile)

Discover modları: 🐾 Eşleşme | 🏠 Sahiplendirme | 🚨 Kayıp
  (chip seçimine göre inline FlatList değişir)

Stack ekranlar:
  PetDetail, Chat, MeetupProposalModal
  Paywall (featureKey? param ile)
  Settings (yasal disclaimer bölümü var)
  PersonalityTest, PuppyPreview
  SuccessStories, CreateSuccessStory, CreateStory
  WhoLikedYou (premium gate)
  UrgentMode (modal, premium gate)
  AdoptionListings → AdoptionDetail, CreateAdoption
  LostPets → LostPetDetail, CreateLostPet, ReportSighting (modal)
  Contests → ContestDetail → SubmitEntry
```

## Premium Sistemi

```ts
// Hook
const { isPremium, showPaywall, requirePremium } = usePremium();

// Kullanım
requirePremium('urgent_mode', () => { /* premium action */ });
showPaywall('who_liked_you');

// Store
usePremiumStore().setTier('premium'); // 'none' | 'premium' | 'breeder_pro'
```

- `isPremium` = `premiumStore.isPremium || profile.is_premium`
- `PremiumGate` bileşeni: `featureKey` prop ile içeriği premium'a kapılar
- `BlurredCard` bileşeni: içeriği bulanıklaştırıp kilit overlay gösterir
- `PaywallScreen`: `{ featureKey?: string }` param alır, context-aware mesaj gösterir
- Tüm `navigate('Paywall')` çağrıları `navigate('Paywall', {})` şeklinde (boş obje zorunlu)

## Urgent Mode Detayları

- DB: `pets.is_urgent`, `urgent_activated_at`, `urgent_expires_at` (now+14days)
- `activateUrgentMode(petId)` / `deactivateUrgentMode(petId)` — `src/api/pets.ts`
- SwipeCard'da: pulsing kırmızı border + sol üst `<UrgentBadge size="small" />`
- Discover query: `.order('is_urgent', { ascending: false })` — urgent petler önce
- UrgentModeModal: ProfileScreen'den açılır

## Önemli Pattern'ler

**Animated vs ReAnimated (SwipeCard):**
```ts
import Animated as ReAnimated from 'react-native-reanimated'; // kart wrapper için
import { Animated } from 'react-native';                       // urgent pulse için
```

**i18n title localization (Contest):**
```ts
const title = i18n.language === 'tr' ? contest.title_tr : contest.title_en;
```

**Contest voting constraint:**
```ts
if (contestStatus !== 'voting') return; // voting dışında oy kullanılamaz
```

**Optimistic vote toggle:** `useContestEntries` içinde — UI anında güncellenir, hata olursa revert edilir.

## Responsive Tasarım Sistemi

`src/hooks/useResponsive.ts` her layout bileşeninde kullanılmalı:

```ts
const { isTablet, wp, hp, rs } = useResponsive();
```

- `isTablet`: `width >= 768`
- `wp(n)`: ekran genişliğinin n%'i
- `hp(n)`: ekran yüksekliğinin n%'i
- `rs(n)`: tablet'te 1.15x ölçeklenen responsive font size
- Hardcoded piksel genişlikleri **yasak** — her zaman `wp()` veya `maxWidth` kullan

## Design System

**Renkler (`src/theme/colors.ts`):**
- Primary (like/aktif): `#FF6B6B`
- Secondary (match/online): `#4ECDC4`
- Danger (nope): `#FF4458`
- Superlike: `#FFD700`
- Background: `#F8F9FA`, Card: `#FFFFFF`
- Text primary: `#1A1A2E`, Text secondary: `#6B7280`
- Adoption: `#6C63FF` (mor), Lost pet: `#E53935` (kırmızı)

**Spacing:** 4px grid (`src/theme/spacing.ts`), border radius: `sm=8, md=12, lg=16, xl=24`

## Mevcut Durum & Yapılacaklar

### Tamamlananlar ✅
- Tüm auth akışı (Splash, Onboarding + yasal disclaimer, Login, Signup)
- PetWizard — tüm 5 adım
- DiscoverScreen — swipe + mod chips (Eşleşme/Sahiplendirme/Kayıp)
- MatchesScreen, ChatScreen, ProfileScreen
- PetDetailScreen, FiltersScreen, SettingsScreen + yasal disclaimer
- PaywallScreen — gradient, feature table, testimonials
- MeetupProposalModal
- **AI:** BreedCompatibilityScore, PersonalityTest, PuppyPreview (Edge Function)
- **Sosyal:** ShareableProfileCard, SuccessStories, PetStories (TikTok)
- **Premium:** premiumStore, usePremium, PremiumGate, BlurredCard, WhoLikedYou
- **Urgent Mode:** UrgentBadge, UrgentModeModal, SwipeCard entegrasyonu
- **Sahiplendirme:** AdoptionCard, AdoptionListingScreen, AdoptionDetailScreen, CreateAdoptionScreen
- **Kayıp Hayvan:** LostPetCard, LostPetScreen, LostPetDetailScreen, CreateLostPetScreen, ReportSightingModal
- **Yarışmalar:** ContestCard, EntryCard, VoteButton, Leaderboard, ContestsScreen, ContestDetailScreen, SubmitEntryScreen
- i18n TR + EN (urgent, premium, paywall, whoLikedYou, adoption, lostPet, contests, legal)
- Migrations: 001–005 (çalıştırıldı)

### Eksik / TODO ⚠️
| Alan | Durum | Notlar |
|---|---|---|
| RevenueCat ödeme | TODO | `PaywallScreen.tsx` → `handlePurchase()` stub |
| Profil stats | Hardcoded 0 | Match/superlike sayısı Supabase'den çekilmeli |
| Hesap silme | Button var | `SettingsScreen.tsx` → `deleteAccount()` API bağlanmalı |
| Konum filtresi | Hook var | Discovery'de mesafe filtresi backend'e bağlanmamış |
| Bildirimler | Toggle var | Expo Notifications entegre edilmeli |
| Yazma indikatörü | Bileşen var | Supabase Realtime presence'a bağlanmamış |
| Pet doğrulama | Badge var | Doğrulama süreci yok |
| Urgent auto-expiry | Manuel | pg_cron veya Edge Function ile otomatik expire yok |
| AdoptionDetail iletişim | Alert | Gerçek mesajlaşma/telefon akışı yok |

## Geliştirme Kuralları

1. **TypeScript strict:** `any` tipi yasak, her şeyi tiple.
2. **i18n zorunlu:** Hardcoded string olmaz — her metin `t('key')` ile.
3. **useResponsive zorunlu:** Her layout bileşeninde kullan.
4. **State yönetimi:** Zustand store'larını kullan; prop drilling yok.
5. **Erişilebilirlik:** Tüm etkileşimli elemanlarda `accessibilityLabel` olmalı.
6. **Loading/Error/Empty:** Her ekran bu 3 durumu handle etmeli.
7. **Klavye:** Input olan her ekranda `KeyboardAvoidingView` kullan.
8. **Safe area:** Her ekranda `react-native-safe-area-context` kullan.
9. **Güvenlik:** Anthropic API key ASLA `EXPO_PUBLIC_` env var olarak tutulmamalı — yalnızca Supabase secret.
10. **Paywall navigate:** `navigate('Paywall', {})` — boş obje zorunlu (`undefined` değil).

## Sık Kullanılan Komutlar

```bash
npm start          # Expo dev server başlat
npm run android    # Android emülatörde çalıştır
npm run ios        # iOS simülatörde çalıştır
```

## Supabase CLI Notları

Yeni migration eklerken: `supabase/migrations/` klasörüne `00N_description.sql` formatında ekle. Sonraki migration numarası **006**. RLS politikalarını her yeni tablo için mutlaka yaz.
