import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/app';
import { useAuth } from '../hooks/useAuth';
import { usePets } from '../hooks/usePets';
import { SplashScreen } from '../screens/auth/SplashScreen';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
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
import { UrgentModeModal } from '../screens/shared/UrgentModeModal';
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
import { colors } from '../theme/colors';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  const { session, profile, isInitialized } = useAuth();

  if (!isInitialized) return <SplashScreen />;

  const isAuthenticated = !!session;
  const hasProfile = !!profile;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <>
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="Auth" component={AuthNavigator} />
        </>
      ) : !hasProfile ? (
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
          <Stack.Screen
            name="UrgentMode"
            component={UrgentModeModal}
            options={{ presentation: 'modal', headerShown: false }}
          />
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
        </>
      )}
    </Stack.Navigator>
  );
};
