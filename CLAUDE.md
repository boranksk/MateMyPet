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
- **Çalışma dizini:** `C:\Users\Boran\MateMyPet`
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
│   │   ├── AdoptionCard.tsx        # Mavi/mor tema, "Detaylı Bilgi" butonu (detay ekranına gider)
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
├── data/
│   ├── species.ts               # SPECIES_LIST taksonomisi (bkz. Tür/Irk Taksonomisi bölümü)
│   └── personalityQuestions.ts  # Karakter testi soruları (13 arketip)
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
│   │   └── BannedScreen.tsx     # Banlanan kullanıcıya gösterilen kilit ekranı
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
│   │   ├── SubmitEntryScreen       # Yarışmaya katılım formu
│   │   ├── ModerationStatusScreen  # Pet onay/red durumu (red nedeni sistem mesajı gibi)
│   │   ├── AdminReviewScreen       # Admin: bekleyen pet/ilan onayı (foto galerisi)
│   │   ├── AdminUsersScreen        # Admin: kullanıcı ban/suspend
│   │   └── ChangeLocationScreen    # Premium: konum pasaportu (manuel konum değişimi)
│   └── wizard/    # PetWizardScreen + steps/ (Step1Basic–Step5Owner)
├── store/
│   ├── authStore, petStore, matchStore, uiStore
│   └── premiumStore.ts      # isPremium, tier ('none'|'premium'|'breeder_pro')
├── theme/         # colors.ts, typography.ts, spacing.ts, index.ts
├── types/
│   ├── database.ts          # Pet (+ is_urgent/urgent_*/moderation_*), User (+is_admin/is_banned), AdoptionListing, LostPet, Contest, ContestEntry
│   └── app.ts               # RootStackParamList (tüm rotalar dahil), SwipeFilters
└── utils/         # date.ts, distance.ts, image.ts, validation.ts, personality.ts, shareProfile.ts, compatibility.ts
supabase/
├── migrations/001_initial.sql       # Temel tablolar
├── migrations/002_ai_features.sql   # AI özellik tabloları
├── migrations/003_social_features.sql  # Stories, success_stories + RPC sayaçlar
├── migrations/004_modes_premium.sql # pets: is_urgent kolonları; adoption_listings; lost_pets
├── migrations/005_contests.sql      # contests, contest_entries, contest_votes + RPC
├── migrations/006_pet_moderation.sql        # pets.moderation_status/rejection_reason/reviewed_at
├── migrations/007_location_moderation_bans.sql # users.is_admin/lat/lng/is_location_override/is_banned; adoption+lostPet moderasyon
├── migrations/008_health_details.sql        # pets.vaccine_karma/vaccine_kuduz/vaccine_losemi/is_dewormed
├── migrations/009_species_taxonomy.sql      # pets.species CHECK constraint — 23 tür
├── migrations/010_storage_policies.sql      # storage.objects RLS (bucket'lar Dashboard'dan policy'siz oluşturulmuştu)
├── migrations/011_remoderate_on_edit.sql    # pet içerik düzenlemesi moderation_status'u pending'e geri alır
├── migrations/012_contact_threads.sql       # matches: context/listing_id/user1_id/user2_id — match dışı "iletişime geç" thread'leri
├── migrations/013_secure_message_insert.sql # messages_insert/meetups_insert: gönderenin gerçekten thread katılımcısı olduğu kontrolü
├── migrations/014_fix_matches_pet1_nullable.sql # 012'nin unuttuğu pet1_id NOT NULL düzeltmesi
└── migrations/015_message_delivery_status.sql   # messages.delivered_at — Gönderildi/İletildi/Okundu tik durumu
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
- `moderation_status TEXT DEFAULT 'pending'` (`pending`/`approved`/`rejected`) + `rejection_reason TEXT` + `reviewed_at TIMESTAMPTZ` — **migration 006**
- `vaccine_karma`, `vaccine_kuduz`, `vaccine_losemi`, `is_dewormed BOOLEAN` — granüler sağlık alanları — **migration 008** (`is_vaccinated` üçü de true ise true)
- `species` CHECK constraint 23 türe genişletildi (bkz. Tür/Irk Taksonomisi) — **migration 009**

**users tablosuna eklenen kolonlar (migration 007):**
- `is_admin BOOLEAN DEFAULT FALSE`
- `lat`, `lng DOUBLE PRECISION` — GPS konumu (Discover'da mesafe hesaplamak için)
- `is_location_override BOOLEAN DEFAULT FALSE` — Premium "Pasaport" ile manuel konum değiştirildi mi
- `is_banned BOOLEAN DEFAULT FALSE` + `ban_reason TEXT`

**adoption_listings / lost_pets tablolarına eklenen kolonlar (migration 007):**
- `moderation_status`, `rejection_reason`, `reviewed_at` — pets ile aynı moderasyon paterni

**RPC fonksiyonlar:** `increment_story_likes`, `decrement_story_likes`, `increment_story_views`, `increment_success_story_likes`, `decrement_success_story_likes`, `increment_entry_votes`, `decrement_entry_votes`

**RLS:** Tüm tablolarda aktif. Admin-only alanlar (`is_admin`, `moderation_status`, `is_banned` vb.) `SECURITY DEFINER` trigger pattern'iyle korunuyor — normal kullanıcı kendi satırında bu alanları doğrudan değiştiremez.

**Storage Bucket'ları** (hepsi public):
- `pet-photos` — pet fotoğrafları, adoption fotoğrafları, contest fotoğrafları
- `pet-stories` — hikaye medyaları
- `success-story-photos` — başarı hikayesi fotoğrafları
- `avatars`, `chat-images` (public), `vet-certificates` (private)

## Navigasyon Akışı

```
Splash → Onboarding (yasal disclaimer son slide'da) → Login/Signup (email OTP doğrulama)
  → (Banlıysa) BannedScreen — giriş engellenir, ban_reason gösterilir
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
  ModerationStatus { petId } — pet onay/red durumu, red nedeni
  AdminReview — sadece is_admin=true; bekleyen pet/ilan onayı
  AdminUsers — sadece is_admin=true; ban/suspend
  ChangeLocation — sadece premium; konum pasaportu
  Filters — Discover filtreleri (ırk, cinsiyet, yaş, mesafe, büyüklük, doğrulanmış)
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

## Moderasyon Sistemi

- Yeni eklenen her pet `moderation_status = 'pending'` ile oluşur; `is_active=true` ve `moderation_status='approved'` olmadan Discover'da görünmez (`getDiscoverPets` her ikisini de filtreler).
- Admin, `AdminReviewScreen`'den tüm fotoğrafları galeri olarak görüp `approvePet(petId)` / `rejectPet(petId, reason)` çağırır — `src/api/pets.ts`.
- Reddedilen pet sahibi `ModerationStatusScreen`'de red nedenini chat/sistem mesajı görünümünde görür.
- Aynı `moderation_status`/`rejection_reason`/`reviewed_at` paterni `adoption_listings` ve `lost_pets` için de var; admin bunları da `AdminReviewScreen`'den onaylar/reddeder.
- Admin yetkisi tamamen `users.is_admin` flag'ine bağlı — UI'da `profile.is_admin` kontrolü ile gösterilir/gizlenir (ör. ProfileScreen'deki admin menü girişleri).

## Konum & Pasaport Sistemi

- `useLocation` hook'u `expo-location` ile GPS konumunu alır, `users.lat`/`users.lng`'e yazar.
- `getDiscoverPets`, `owner:users(lat,lng)` join'i ile mesafe hesaplar (`utils/distance.ts` → `haversineDistance`); `filters.maxDistance` km cinsinden hard filtre, `is_urgent` sonra mesafeye göre sıralanır.
- **Premium Pasaport:** Sadece premium kullanıcılar `ChangeLocationScreen`'den `expo-location` `geocodeAsync` ile manuel şehir/konum seçip `is_location_override=true` yapabilir (Tinder Passport benzeri).
- `FiltersScreen`'de artık tür (species) filtresi yok — aktif petin türü zaten sabit; sadece o türün **breed/sub-type** filtresi (crossbreedable türlerde) veya kilitli-eşleşme ipucu gösterilir.

## Admin Sistemi

- Tek yetki kaynağı: `users.is_admin = true` (migration 007). Service-role key/CLI olmadığı için bu flag'i set etmek **Supabase Dashboard SQL Editor**'den manuel `UPDATE` ile yapılır.
- `AdminReviewScreen` — bekleyen pet/sahiplendirme/kayıp ilanlarını foto galerisiyle onayla/reddet.
- `AdminUsersScreen` — kullanıcı ban/suspend (`users.is_banned`, `ban_reason`); banlı kullanıcı login'de `BannedScreen`'e yönlenir.
- Admin-only kolonlar RLS + `SECURITY DEFINER` trigger ile korunur; normal kullanıcı kendi `is_admin`/`is_banned`/`moderation_status` alanını client'tan değiştiremez.

## Mesajlaşma / İletişim Thread'leri Sistemi

`matches` tablosu artık iki tür konuşmayı temsil ediyor (`context` kolonuyla ayrılıyor, migration 012):
- `context='match'` — klasik swipe eşleşmesi, `pet1_id`/`pet2_id` dolu (eskisi gibi).
- `context='adoption'` / `'lost_pet'` — swipe olmadan "İletişime Geç" ile açılan thread; `pet1_id`/`pet2_id` NULL, bunun yerine `user1_id`/`user2_id` (iki insan) + `listing_id` (`adoption_listings`/`lost_pets` id'si) dolu.

- `getOrCreateContactThread(context, listingId, otherUserId)` — `src/api/messages.ts`. Aynı ilan+kullanıcı çifti için tekrar thread açmaz (partial unique index, `LEAST/GREATEST(user1_id,user2_id)` ile sırasız normalize edilir).
- `AdoptionDetailScreen` / `LostPetDetailScreen`: ilan sahibi değilseniz "İletişime Geç" butonu bunu çağırıp `Chat`'e yönlendirir; **ilan sahibiyseniz** buton yerine ilanı `updateAdoptionStatus(id,'adopted')` / `updateLostPetStatus(id,'found')` ile kapatıp listeden kaldıran buton çıkar ("Sahiplenildi"/"Bulundu Olarak İşaretle").
- `MatchesScreen` ("Mesajlar" sekmesi/tab) `context`'e göre 3 ayrı başlık altında listeler: **Eşleşmeler** (+ swipe'a özel "Yeni Eşleşmeler" carousel'i, sadece bu kategoride), **Sahiplendirme**, **Kayıp İlanları**. Her biri `getMatches`'in zaten `last_message_at DESC` sıraladığı tek listeden context'e göre filtrelenir — ayrıca sıralama yapılmaz.
- Okunmamış mesaj sayısı: `match.unread_count` (`getMatches` içinde gerçek sayı olarak hesaplanır) — satırda numaralı rozet (`3`, `99+`) olarak gösterilir, eski tek nokta kaldırıldı.
- Mesaj tik durumu (`MessageBubble`): Gönderildi=tek gri tik, İletildi=çift gri tik, Okundu=çift **mavi** tik (`colors.readTick`). `messages.delivered_at` (migration 015) — push bildirim altyapısı olmadığı için "iletildi" durumu **yaklaşık**: alıcının Mesajlar sekmesini açıp o eşleşmeyi listede görmesiyle işaretlenir (`getMatches` içinde toplu UPDATE), sohbeti gerçekten açmasına gerek yok.
- **Bilinen sınır:** `useMessages`/`subscribeToMessages` sadece `INSERT` realtime event'i dinliyor, `UPDATE` dinlemiyor. Yani karşı taraf mesajınızı okurken siz o sohbeti açık tutuyorsanız tik anlık mavi olmaz — sohbetten çıkıp tekrar girince günceli görürsünüz (hem `is_read` hem `delivered_at` için geçerli, yeni bir kısıtlama değil).
- **Güvenlik (migration 013):** `messages_insert`/`meetups_insert` RLS artık göndericinin gerçekten o `match_id`'nin katılımcısı olduğunu da kontrol ediyor — önceden sadece `sender_id = auth.uid()` kontrol ediliyordu, yani `match_id`'yi bilen/tahmin eden herkes başka birinin konuşmasına mesaj enjekte edebiliyordu.

## Tür/Irk Taksonomisi (`src/data/species.ts`)

Eşleşmenin biyolojik/yasal olarak mümkün olmayan türler arasında asla önerilmemesi için tür+ırk birlikte ele alınır:

- **Birincil türler** (`PRIMARY_SPECIES`, doğrudan ızgarada): Kedi, Köpek, Tavşan, Hamster, Muhabbet Kuşu, Papağan, Gine Domuzu.
- **İkincil türler** (`SECONDARY_SPECIES`, "Diğer" butonuyla açılır): Güvercin, Kaplumbağa, Kertenkele, Yılan, Kurbağa/Amfibi, Eklembacaklı, Kümes Hayvanı, Ötücü Kuş, Fare/Sıçan, Gelincik, At, Çiftlik Hayvanı, Akvaryum Balığı, Karides/Salyangoz, Diğer.
- Her `SpeciesDef`'te `crossbreedable: boolean` alanı var:
  - `true` → ırk, aynı biyolojik tür içinde **yumuşak tercih filtresi** (örn. British kedi ↔ Tekir kedi eşleşebilir, kullanıcı isterse ırkla filtreler).
  - `false` → "ırk" listesi aslında birbiriyle üreyemeyen **ayrı türleri** temsil eder (örn. Gecko vs İguana) — tür gibi **sert eşleşme kapısı**; `getDiscoverPets` ve `calculateCompatibility` bunu `species` ile aynı sıkılıkta zorunlu kılar.
- Wizard'da (`Step1Basic.tsx`) ırk seçimi chip'lerle yapılır; listede olmayan bir ırk için "Diğer" chip'ine basınca serbest metin alanı açılır.
- Listelenmemiş bir tür/ırk eklenirse: `species.ts`'e ekle + `tr.json`/`en.json`'a `wizard.<key>` ve `wizard.breeds.<key>` çevirilerini ekle — kod tarafında başka değişiklik gerekmez.

## Karakter (Personality) Sistemi

- `PersonalityTag` (15 etiket, Step3'te en fazla 5 seçilebilir) ve `PersonalityType` (13 arketip) — `src/types/database.ts`.
- `PERSONALITY_TYPE_INFO` (`src/utils/personality.ts`) her arketip için emoji + i18n key tutar.
- `src/data/personalityQuestions.ts` — Karakter Testi soruları; sorular tür-bağımsız yazılmalı (ör. "Parkta ne yapar?" gibi yalnızca dışarı çıkan hayvanlara uyan sorulardan kaçın).
- Mevcut bir `PersonalityTag`/`PersonalityType` değeri **asla yeniden adlandırılmaz/silinmez** — zaten kaydedilmiş pet profillerini sahipsiz bırakır; yeni özellik eklerken sadece union'a ekleme yapılır.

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
- **Sahiplendirme:** AdoptionCard (çoklu fotoğraf yükleme gerçekten Storage'a kaydediliyor, "Detaylı Bilgi" butonu), AdoptionListingScreen, AdoptionDetailScreen (fotoğraf galerisi + ok tuşları + nokta göstergesi, "İletişime Geç"/"Sahiplenildi" işaretleme), CreateAdoptionScreen (≥1 fotoğraf zorunlu)
- **Kayıp Hayvan:** LostPetCard, LostPetScreen, LostPetDetailScreen ("İletişime Geç"/"Bulundu Olarak İşaretle"), CreateLostPetScreen (fotoğraf yükleme Storage'a bağlandı, ≥1 fotoğraf zorunlu, telefon `+90 5XX XXX XX XX` maskesi), ReportSightingModal
- **Mesajlaşma:** match dışı "İletişime Geç" thread'leri (sahiplendirme/kayıp), MatchesScreen'de kategori bazlı gelen kutusu (Eşleşmeler/Sahiplendirme/Kayıp), okunmamış mesaj sayacı, Gönderildi/İletildi/Okundu tik sistemi — bkz. Mesajlaşma bölümü
- **Yarışmalar:** ContestCard, EntryCard, VoteButton, Leaderboard, ContestsScreen, ContestDetailScreen, SubmitEntryScreen
- i18n TR + EN (urgent, premium, paywall, whoLikedYou, adoption, lostPet, contests, legal)
- **Moderasyon:** pet/sahiplendirme/kayıp ilanı onay-red akışı, ModerationStatusScreen, AdminReviewScreen
- **Admin:** `users.is_admin` flag, AdminUsersScreen (ban/suspend), BannedScreen
- **Konum:** GPS yakalama (`useLocation`), mesafeye göre Discover sıralama/filtreleme, Premium Pasaport (ChangeLocationScreen)
- **SettingsScreen:** kapsamlı yeniden yazım (hesap, gizlilik, bildirim, dil, yasal, admin girişleri)
- **Karakter sistemi:** 15 personality tag, 13 arketip, tür-bağımsız karakter testi soruları
- **Sağlık:** Granüler aşı checkbox'ları (KARMA/KUDUZ/LÖSEMİ) + iç-dış parazit toggle
- **Tür/Irk Taksonomisi:** 23 tür (7 birincil + 15 ikincil + diğer), `crossbreedable` ile sert/yumuşak eşleşme kapısı, serbest metin "Diğer" ırk girişi
- Migrations: 001–011 çalıştırıldı; **012–015 kullanıcının Supabase Dashboard → SQL Editor'den manuel çalıştırması gerekiyor** (bu ortamda CLI/service-role yok) — çalıştırılmadıysa "İletişime Geç" ve mesaj tik/okunmamış-sayısı özellikleri `matches.context`/`messages.delivered_at` kolonları eksik olduğu için hata verir

### Eksik / TODO ⚠️
| Alan | Durum | Notlar |
|---|---|---|
| RevenueCat ödeme | TODO | `PaywallScreen.tsx` → `handlePurchase()` stub |
| Profil stats | Hardcoded 0 | Match/superlike sayısı Supabase'den çekilmeli |
| Hesap silme | Button var | `SettingsScreen.tsx` → `deleteAccount()` API bağlanmalı |
| Bildirimler | Toggle var | Expo Notifications entegre edilmeli |
| Yazma indikatörü | Bileşen var | Supabase Realtime presence'a bağlanmamış |
| Pet doğrulama | Badge var | Doğrulama süreci yok |
| Urgent auto-expiry | Manuel | pg_cron veya Edge Function ile otomatik expire yok |
| `editPetId` ile pet düzenleme | **Bug** | `PetWizardScreen` route param'ı okumuyor; "profili düzenle" her zaman yeni pet/profil oluşturmaya çalışıyor ve `createProfile` aynı user id'yi tekrar insert edip hata fırlatabilir |
| Kısırlaştırılmış pet uyumluluk puanı | **Açık karar bekliyor** | `compatibility.ts` → `healthScore()` iki taraf da kısırsa +25, biri kısırsa +10 bonus veriyor; bu, üreme amaçlı eşleştirmeyle çelişiyor. Seçenekler: (A) kısır petleri Discover'dan çıkar, (B) bonusu kaldır/sıfırla, (C) olduğu gibi bırak — henüz karar verilmedi |
| LostPetCard foto/overlap kontrolü | **Kontrol edilmedi** | AdoptionCard'da fotoğrafsız kart + rozet üst üste binme bug'ı düzeltildi (bkz. git log); `LostPetCard.tsx`'in aynı absolute-positioned rozet paternini kullanıp kullanmadığı, aynı bug'ı taşıyıp taşımadığı kontrol edilmedi |
| Mesaj tik/unread canlı güncelleme | Bilinen sınır | `subscribeToMessages` sadece INSERT dinliyor; sohbet açıkken karşı taraf okuduğunda/mesaj iletildiğinde tik anlık güncellenmez, sohbete tekrar girince günceli görünür |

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

Yeni migration eklerken: `supabase/migrations/` klasörüne `0NN_description.sql` formatında ekle. Sonraki migration numarası **016**. RLS politikalarını her yeni tablo için mutlaka yaz.

Service-role key veya Supabase CLI link'i bu ortamda mevcut değil (yalnızca `EXPO_PUBLIC_SUPABASE_ANON_KEY`). Admin flag set etmek, premium'a geçirmek gibi ayrıcalıklı yazımlar için kullanıcıya ham SQL verilir; kullanıcı bunu Supabase Dashboard → SQL Editor'den kendisi çalıştırır.
