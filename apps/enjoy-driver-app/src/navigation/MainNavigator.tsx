import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from '../screens/main/HomeScreen';
import RideRequestScreen from '../screens/main/RideRequestScreen';
import ActiveRideScreen from '../screens/main/ActiveRideScreen';
import ActiveRentalScreen from '../screens/main/ActiveRentalScreen';
import EarningsScreen from '../screens/main/EarningsScreen';
import IncentivesScreen from '../screens/main/IncentivesScreen';
import IncentiveDetailsScreen from '../screens/main/IncentiveDetailsScreen';
import PayoutScreen from '../screens/main/PayoutScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import DriverSubscriptionScreen from '../screens/main/DriverSubscriptionScreen';

export type MainTabParamList = {
  HomeTab: undefined;
  IncentivesTab: undefined;
  EarningsTab: undefined;
  ProfileTab: undefined;
};

export type HomeStackParamList = {
  Home: undefined;
  RideRequest: { rideId: number };
  ActiveRide: { rideId: number };
  RentalRequest: { rentalId: number };
  ActiveRental: { rentalId: number };
  DriverSubscription: undefined;
};

export type EarningsStackParamList = {
  Earnings: undefined;
  Payouts: undefined;
};

export type IncentivesStackParamList = {
  IncentivesList: undefined;
  IncentiveDetails: { incentiveId: number };
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const EarningsStack = createNativeStackNavigator<EarningsStackParamList>();
const IncentivesStack = createNativeStackNavigator<IncentivesStackParamList>();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <HomeStack.Screen
        name="RideRequest"
        component={RideRequestScreen}
        options={{ title: 'New Ride Request', presentation: 'modal' }}
      />
      <HomeStack.Screen
        name="ActiveRide"
        component={ActiveRideScreen}
        options={{ title: 'Active Ride', headerBackVisible: false }}
      />
      <HomeStack.Screen
        name="RentalRequest"
        component={RideRequestScreen}
        options={{ title: 'New Rental Request', presentation: 'modal' }}
      />
      <HomeStack.Screen
        name="ActiveRental"
        component={ActiveRentalScreen}
        options={{ title: 'Active Rental', headerBackVisible: false }}
      />
      <HomeStack.Screen
        name="DriverSubscription"
        component={DriverSubscriptionScreen}
        options={{ title: 'Subscription Plans' }}
      />
    </HomeStack.Navigator>
  );
}

function EarningsStackNavigator() {
  return (
    <EarningsStack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#f9fafb',
        },
        headerShadowVisible: false,
        headerTintColor: '#111827',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <EarningsStack.Screen
        name="Earnings"
        component={EarningsScreen}
        options={{ title: 'Earnings' }}
      />
      <EarningsStack.Screen
        name="Payouts"
        component={PayoutScreen}
        options={{ title: 'Payouts' }}
      />
    </EarningsStack.Navigator>
  );
}

function IncentivesStackNavigator() {
  return (
    <IncentivesStack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#f9fafb',
        },
        headerShadowVisible: false,
        headerTintColor: '#111827',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <IncentivesStack.Screen
        name="IncentivesList"
        component={IncentivesScreen}
        options={{ title: 'Incentives' }}
      />
      <IncentivesStack.Screen
        name="IncentiveDetails"
        component={IncentiveDetailsScreen}
        options={{ title: 'Incentive Details' }}
      />
    </IncentivesStack.Navigator>
  );
}

export default function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: '#10b981',
        tabBarInactiveTintColor: '#6b7280',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopColor: '#e5e7eb',
          paddingTop: 8,
          paddingBottom: 8,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'HomeTab') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'IncentivesTab') {
            iconName = focused ? 'trophy' : 'trophy-outline';
          } else if (route.name === 'EarningsTab') {
            iconName = focused ? 'wallet' : 'wallet-outline';
          } else if (route.name === 'ProfileTab') {
            iconName = focused ? 'person' : 'person-outline';
          } else {
            iconName = 'ellipse';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{
          headerShown: false,
          tabBarLabel: 'Home',
        }}
      />
      <Tab.Screen
        name="IncentivesTab"
        component={IncentivesStackNavigator}
        options={{
          headerShown: false,
          tabBarLabel: 'Incentives',
        }}
      />
      <Tab.Screen
        name="EarningsTab"
        component={EarningsStackNavigator}
        options={{
          headerShown: false,
          tabBarLabel: 'Earnings',
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarLabel: 'Profile',
          headerStyle: {
            backgroundColor: '#f9fafb',
          },
          headerShadowVisible: false,
        }}
      />
    </Tab.Navigator>
  );
}
