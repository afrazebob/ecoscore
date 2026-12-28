import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';
import ResetPasswordScreen from '../screens/ResetPasswordScreen';
import EcopointsScreen from '../screens/EcopointsScreen';
import CanIRecycleScreen from '../screens/CanIRecycleScreen';
import DisposalsScreen from '../screens/DisposalsScreen';
import ImpactScreen from '../screens/ImpactScreen';
import ProfileScreen from '../screens/ProfileScreen';
import EcopointDetailScreen from '../screens/EcopointDetailScreen';
import EcopointFormScreen from '../screens/EcopointFormScreen';
import CheckInScreen from '../screens/CheckInScreen';
import ReceiptScreen from '../screens/ReceiptScreen';
import EditDisposalScreen from '../screens/EditDisposalScreen';
import CouponsScreen from '../screens/CouponsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const icon = (name) => ({ color, size }) => <Ionicons name={name} size={size} color={color} />;

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        header: () => <Header />,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontWeight: '600', fontSize: 11 },
      }}
    >
      <Tab.Screen name="Ecopoints" component={EcopointsScreen} options={{ tabBarLabel: 'Pontos', tabBarIcon: icon('location') }} />
      <Tab.Screen name="CanIRecycle" component={CanIRecycleScreen} options={{ tabBarLabel: 'IA', tabBarIcon: icon('sparkles') }} />
      <Tab.Screen name="Disposals" component={DisposalsScreen} options={{ tabBarLabel: 'Descartes', tabBarIcon: icon('list') }} />
      <Tab.Screen name="Impact" component={ImpactScreen} options={{ tabBarLabel: 'Impacto', tabBarIcon: icon('leaf') }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'Perfil', tabBarIcon: icon('person') }} />
    </Tab.Navigator>
  );
}

const stackOptions = {
  headerStyle: { backgroundColor: colors.primaryDark },
  headerTintColor: '#ffffff',
  headerTitleStyle: { fontWeight: 'bold' },
};

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? (
        <Stack.Navigator screenOptions={stackOptions}>
          <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
          <Stack.Screen name="EcopointDetail" component={EcopointDetailScreen} options={{ title: 'Ecoponto' }} />
          <Stack.Screen name="EcopointForm" component={EcopointFormScreen} options={{ title: 'Ecoponto' }} />
          <Stack.Screen name="CheckIn" component={CheckInScreen} options={{ title: 'Check-in de Descarte' }} />
          <Stack.Screen name="Receipt" component={ReceiptScreen} options={{ title: 'Comprovante' }} />
          <Stack.Screen name="EditDisposal" component={EditDisposalScreen} options={{ title: 'Editar descarte' }} />
          <Stack.Screen name="Coupons" component={CouponsScreen} options={{ title: 'Cupons e relatório' }} />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator screenOptions={stackOptions}>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="SignUp" component={SignUpScreen} options={{ title: 'Criar conta' }} />
          <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} options={{ title: 'Recuperar senha' }} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}
