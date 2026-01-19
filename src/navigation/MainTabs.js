import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme';
import useAuthStore from '../stores/authStore';

import TournamentsScreen from '../screens/tournaments/TournamentsScreen';
import TournamentDetailScreen from '../screens/tournaments/TournamentDetailScreen';
import BracketScreen from '../screens/bracket/BracketScreen';
import MatchupScreen from '../screens/bracket/MatchupScreen';
import BarDetailScreen from '../screens/bars/BarDetailScreen';
import RegisterBarScreen from '../screens/bars/RegisterBarScreen';
import EditBarScreen from '../screens/bars/EditBarScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import AdminScreen from '../screens/admin/AdminScreen';

const Tab = createBottomTabNavigator();
const TournamentStack = createNativeStackNavigator();
const ProfileStack = createNativeStackNavigator();
const AdminStack = createNativeStackNavigator();

const screenOptions = {
  headerStyle: {
    backgroundColor: colors.dark.background,
  },
  headerTintColor: colors.amber[500],
  headerTitleStyle: {
    fontWeight: 'bold',
  },
  contentStyle: {
    backgroundColor: colors.dark.background,
  },
};

const TournamentsStackScreen = () => {
  return (
    <TournamentStack.Navigator screenOptions={screenOptions}>
      <TournamentStack.Screen
        name="TournamentsList"
        component={TournamentsScreen}
        options={{ title: 'Tournaments' }}
      />
      <TournamentStack.Screen
        name="TournamentDetail"
        component={TournamentDetailScreen}
        options={{ title: 'Tournament' }}
      />
      <TournamentStack.Screen
        name="Bracket"
        component={BracketScreen}
        options={{ title: 'Bracket' }}
      />
      <TournamentStack.Screen
        name="Matchup"
        component={MatchupScreen}
        options={{ title: 'Matchup' }}
      />
      <TournamentStack.Screen
        name="BarDetail"
        component={BarDetailScreen}
        options={{ title: 'Bar Details' }}
      />
    </TournamentStack.Navigator>
  );
};

const ProfileStackScreen = () => {
  return (
    <ProfileStack.Navigator screenOptions={screenOptions}>
      <ProfileStack.Screen
        name="ProfileMain"
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
      <ProfileStack.Screen
        name="RegisterBar"
        component={RegisterBarScreen}
        options={{ title: 'Register Bar' }}
      />
      <ProfileStack.Screen
        name="EditBar"
        component={EditBarScreen}
        options={{ title: 'Edit Bar' }}
      />
      <ProfileStack.Screen
        name="BarDetail"
        component={BarDetailScreen}
        options={{ title: 'Bar Details' }}
      />
    </ProfileStack.Navigator>
  );
};

const AdminStackScreen = () => {
  return (
    <AdminStack.Navigator screenOptions={screenOptions}>
      <AdminStack.Screen
        name="AdminMain"
        component={AdminScreen}
        options={{ title: 'Admin' }}
      />
      <AdminStack.Screen
        name="BarDetail"
        component={BarDetailScreen}
        options={{ title: 'Bar Details' }}
      />
    </AdminStack.Navigator>
  );
};

const MainTabs = () => {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Tournaments') {
            iconName = focused ? 'trophy' : 'trophy-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'account' : 'account-outline';
          } else if (route.name === 'Admin') {
            iconName = focused ? 'shield-crown' : 'shield-crown-outline';
          }

          return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.amber[500],
        tabBarInactiveTintColor: colors.amber[200],
        tabBarStyle: {
          backgroundColor: colors.dark.surface,
          borderTopColor: colors.dark.border,
          borderTopWidth: 1,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen
        name="Tournaments"
        component={TournamentsStackScreen}
        options={{
          tabBarLabel: 'Tournaments',
        }}
      />
      {isAdmin && (
        <Tab.Screen
          name="Admin"
          component={AdminStackScreen}
          options={{
            tabBarLabel: 'Admin',
          }}
        />
      )}
      <Tab.Screen
        name="Profile"
        component={ProfileStackScreen}
        options={{
          tabBarLabel: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
};

export default MainTabs;
