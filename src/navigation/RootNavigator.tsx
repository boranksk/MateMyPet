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
        </>
      )}
    </Stack.Navigator>
  );
};
