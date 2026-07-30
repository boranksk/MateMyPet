import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Heart, Search, User, Clapperboard, Trophy } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { MainTabParamList } from '../types/app';
import { DiscoverScreen } from '../screens/main/DiscoverScreen';
import { MatchesScreen } from '../screens/main/MatchesScreen';
import { ProfileScreen } from '../screens/main/ProfileScreen';
import { StoriesScreen } from '../screens/main/StoriesScreen';
import { ContestsScreen } from '../screens/shared/ContestsScreen';
import { colors } from '../theme/colors';
import { isTablet } from '../hooks/useResponsive';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_HEIGHT = isTablet ? 64 : 56;

export const MainTabNavigator: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          height: TAB_HEIGHT,
          paddingBottom: 8,
          paddingTop: 8,
          borderTopColor: colors.border,
          backgroundColor: colors.white,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tab.Screen
        name="Discover"
        component={DiscoverScreen}
        options={{
          tabBarLabel: t('discover.title'),
          tabBarIcon: ({ color, size }) => <Search size={size} color={color} />,
          tabBarAccessibilityLabel: t('discover.title'),
        }}
      />
      <Tab.Screen
        name="Stories"
        component={StoriesScreen}
        options={{
          tabBarLabel: t('stories.title'),
          tabBarIcon: ({ color, size }) => <Clapperboard size={size} color={color} />,
          tabBarAccessibilityLabel: t('stories.title'),
        }}
      />
      <Tab.Screen
        name="Matches"
        component={MatchesScreen}
        options={{
          tabBarLabel: t('matches.title'),
          tabBarIcon: ({ color, size }) => <Heart size={size} color={color} />,
          tabBarAccessibilityLabel: t('matches.title'),
        }}
      />
      <Tab.Screen
        name="Contests"
        component={ContestsScreen}
        options={{
          tabBarLabel: t('contests.tabLabel'),
          tabBarIcon: ({ color, size }) => <Trophy size={size} color={color} />,
          tabBarAccessibilityLabel: t('contests.title'),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: t('profile.title'),
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
          tabBarAccessibilityLabel: t('profile.title'),
        }}
      />
    </Tab.Navigator>
  );
};
