import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/app';
import { useAuth } from '../hooks/useAuth';
import { usePets } from '../hooks/usePets';
import { SplashScreen } from '../screens/auth/SplashScreen';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
import { BannedScreen } from '../screens/auth/BannedScreen';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';
import { PetWizardScreen } from '../screens/wizard/PetWizardScreen';
import { PetDetailScreen } from '../screens/shared/PetDetailScreen';
import { ChatScreen } from '../screens/main/ChatScreen';
import { MeetupProposalModal } from '../screens/shared/MeetupProposalModal';
import { PaywallScreen } from '../screens/shared/PaywallScreen';
import { SettingsScreen } from '../screens/shared/SettingsScreen';
import { FiltersScreen } from '../screens/shared/FiltersScreen';
import { PersonalityTestScreen } from '../screens/shared/PersonalityTestScreen';
import { PuppyPreviewModal } from '../screens/shared/PuppyPreviewModal';
import { SuccessStoriesScreen } from '../screens/shared/SuccessStoriesScreen';
import { CreateSuccessStoryScreen } from '../screens/shared/CreateSuccessStoryScreen';
import { CreateStoryScreen } from '../screens/shared/CreateStoryScreen';
import { WhoLikedYouScreen } from '../screens/shared/WhoLikedYouScreen';
import { AdoptionListingScreen } from '../screens/shared/AdoptionListingScreen';
import { CreateAdoptionScreen } from '../screens/shared/CreateAdoptionScreen';
import { LostPetScreen } from '../screens/shared/LostPetScreen';
import { CreateLostPetScreen } from '../screens/shared/CreateLostPetScreen';
import { ReportSightingModal } from '../screens/shared/ReportSightingModal';
import { AdoptionDetailScreen } from '../screens/shared/AdoptionDetailScreen';
import { LostPetDetailScreen } from '../screens/shared/LostPetDetailScreen';
import { ContestsScreen } from '../screens/shared/ContestsScreen';
import { ContestDetailScreen } from '../screens/shared/ContestDetailScreen';
import { SubmitEntryScreen } from '../screens/shared/SubmitEntryScreen';
import { ModerationStatusScreen } from '../screens/shared/ModerationStatusScreen';
import { AdminReviewScreen } from '../screens/shared/AdminReviewScreen';
import { AdminUsersScreen } from '../screens/shared/AdminUsersScreen';
import { ChangeLocationScreen } from '../screens/shared/ChangeLocationScreen';
import { colors } from '../theme/colors';
import { useTranslation } from 'react-i18next';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  const { t } = useTranslation();
  const { session, profile, isInitialized } = useAuth();
  const { myPets, loadMyPets } = usePets();
  const [petsChecked, setPetsChecked] = useState(false);

  const isAuthenticated = !!session;
  const hasProfile = !!profile;

  useEffect(() => {
    if (isAuthenticated && hasProfile) {
      setPetsChecked(false);
      loadMyPets().finally(() => setPetsChecked(true));
    }
  }, [isAuthenticated, hasProfile, session?.user?.id]);

  if (!isInitialized) return <SplashScreen />;
  if (profile?.is_banned) return <BannedScreen />;
  if (isAuthenticated && hasProfile && !petsChecked) return <SplashScreen />;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <>
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="Auth" component={AuthNavigator} />
        </>
      ) : !hasProfile || myPets.length === 0 ? (
        <Stack.Screen name="PetWizard" component={PetWizardScreen} initialParams={{}} />
      ) : (
        <>
          <Stack.Screen name="Main" component={MainTabNavigator} />
          <Stack.Screen name="PetWizard" component={PetWizardScreen} />
          <Stack.Screen
            name="PetDetail"
            component={PetDetailScreen}
            options={{ headerShown: true, title: '', headerTintColor: colors.textPrimary }}
          />
          <Stack.Screen
            name="Chat"
            component={ChatScreen}
            options={({ route }) => ({
              headerShown: true,
              title: route.params.petName,
              headerTintColor: colors.textPrimary,
              headerBackTitleVisible: false,
            })}
          />
          <Stack.Screen
            name="MeetupProposal"
            component={MeetupProposalModal}
            options={{ presentation: 'modal', headerShown: false }}
          />
          <Stack.Screen name="Paywall" component={PaywallScreen} options={{ presentation: 'modal', headerShown: false }} />
          <Stack.Screen name="Settings" component={SettingsScreen} options={{ headerShown: true, title: '', headerTintColor: colors.textPrimary }} />
          <Stack.Screen name="Filters" options={{ presentation: 'modal', headerShown: false }}>
            {({ navigation: nav }) => (
              <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
                <View style={{ flex: 1, padding: 20 }}>
                  <FiltersScreen onApply={() => nav.goBack()} />
                </View>
              </SafeAreaView>
            )}
          </Stack.Screen>
          <Stack.Screen
            name="PersonalityTest"
            component={PersonalityTestScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="PuppyPreview"
            component={PuppyPreviewModal}
            options={{ presentation: 'modal', headerShown: false }}
          />
          <Stack.Screen
            name="SuccessStories"
            component={SuccessStoriesScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="CreateSuccessStory"
            component={CreateSuccessStoryScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="CreateStory"
            component={CreateStoryScreen}
            options={{ presentation: 'modal', headerShown: false }}
          />
          <Stack.Screen name="WhoLikedYou" component={WhoLikedYouScreen} options={{ headerShown: false }} />
          <Stack.Screen name="AdoptionListings" component={AdoptionListingScreen} options={{ headerShown: false }} />
          <Stack.Screen name="CreateAdoption" component={CreateAdoptionScreen} options={{ headerShown: false }} />
          <Stack.Screen name="AdoptionDetail" component={AdoptionDetailScreen} options={{ headerShown: false }} />
          <Stack.Screen name="LostPets" component={LostPetScreen} options={{ headerShown: false }} />
          <Stack.Screen name="CreateLostPet" component={CreateLostPetScreen} options={{ headerShown: false }} />
          <Stack.Screen name="LostPetDetail" component={LostPetDetailScreen} options={{ headerShown: false }} />
          <Stack.Screen
            name="ReportSighting"
            component={ReportSightingModal}
            options={{ presentation: 'modal', headerShown: false }}
          />
          <Stack.Screen name="Contests" component={ContestsScreen} options={{ headerShown: false }} />
          <Stack.Screen name="ContestDetail" component={ContestDetailScreen} options={{ headerShown: false }} />
          <Stack.Screen name="SubmitEntry" component={SubmitEntryScreen} options={{ headerShown: false }} />
          <Stack.Screen
            name="ModerationStatus"
            component={ModerationStatusScreen}
            options={{ headerShown: true, title: t('moderation.teamName'), headerTintColor: colors.textPrimary }}
          />
          <Stack.Screen
            name="ChangeLocation"
            component={ChangeLocationScreen}
            options={{ presentation: 'modal', headerShown: false }}
          />
          {profile?.is_admin && (
            <>
              <Stack.Screen
                name="AdminReview"
                component={AdminReviewScreen}
                options={{ headerShown: true, title: t('moderation.adminReviewTitle'), headerTintColor: colors.textPrimary }}
              />
              <Stack.Screen
                name="AdminUsers"
                component={AdminUsersScreen}
                options={{ headerShown: true, title: t('moderation.adminUsersTitle'), headerTintColor: colors.textPrimary }}
              />
            </>
          )}
        </>
      )}
    </Stack.Navigator>
  );
};
