import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { LoginPage } from './src/pages/LoginPage';
import { RegisterPage } from './src/pages/RegisterPage';
import { HomePage } from './src/pages/HomePage';
import { ReservasPage } from './src/pages/ReservasPage';
import { ConfiguracionPage } from './src/pages/ConfiguracionPage';

const AuthStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

type TabIconProps = { focused: boolean; color: string; size: number };
function TabIconHome({ focused, color, size }: TabIconProps) {
  return <Ionicons name={focused ? 'home' : 'home-outline'} size={size} color={color} />;
}
function TabIconCalendar({ focused, color, size }: TabIconProps) {
  return <Ionicons name={focused ? 'calendar' : 'calendar-outline'} size={size} color={color} />;
}
function TabIconSettings({ focused, color, size }: TabIconProps) {
  return <Ionicons name={focused ? 'settings' : 'settings-outline'} size={size} color={color} />;
}

function AuthStackScreen() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function LoginScreen({ navigation }: { navigation: { navigate: (name: string) => void } }) {
  return (
    <LoginPage
      onGoToRegister={() => navigation.navigate('Register')}
      onLoginSuccess={() => {}}
    />
  );
}

function RegisterScreen({ navigation }: { navigation: { goBack: () => void } }) {
  return (
    <RegisterPage
      onGoToLogin={() => navigation.goBack()}
      onRegisterSuccess={() => {}}
    />
  );
}

function ConfiguracionScreen() {
  return <ConfiguracionPage onLogout={() => {}} />;
}

function AppNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#2f95dc" />
      </View>
    );
  }

  if (!user) {
    return <AuthStackScreen />;
  }

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        tabBarLabelStyle: { fontSize: 12 },
        tabBarActiveTintColor: '#2f95dc',
        tabBarInactiveTintColor: '#666',
      }}
    >
      <Tab.Screen
        name="Inicio"
        component={HomePage}
        options={{ tabBarIcon: TabIconHome }}
      />
      <Tab.Screen
        name="Reservas"
        component={ReservasPage}
        options={{ tabBarIcon: TabIconCalendar }}
      />
      <Tab.Screen
        name="Configuración"
        component={ConfiguracionScreen}
        options={{ tabBarLabel: 'Configuración', tabBarIcon: TabIconSettings }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <NavigationContainer>
          <AppNavigator />
        </NavigationContainer>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
