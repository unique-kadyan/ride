import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from '../screens/main/HomeScreen';
import BookRideScreen from '../screens/main/BookRideScreen';
import ScheduleRideScreen from '../screens/main/ScheduleRideScreen';
import ScheduledRidesScreen from '../screens/main/ScheduledRidesScreen';
import RideTrackingScreen from '../screens/main/RideTrackingScreen';
import PoolRideScreen from '../screens/main/PoolRideScreen';
import RidesScreen from '../screens/main/RidesScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import SubscriptionScreen from '../screens/main/SubscriptionScreen';
import SubscriptionDetailsScreen from '../screens/main/SubscriptionDetailsScreen';
import SafetyScreen from '../screens/main/SafetyScreen';
import SOSScreen from '../screens/main/SOSScreen';
import TrustedContactsScreen from '../screens/main/TrustedContactsScreen';
import FareSplitScreen from '../screens/main/FareSplitScreen';
import SplitRequestScreen from '../screens/main/SplitRequestScreen';
import RentalsScreen from '../screens/main/RentalsScreen';
import RentalTrackingScreen from '../screens/main/RentalTrackingScreen';
import OutstationScreen from '../screens/main/OutstationScreen';
import OutstationBookingScreen from '../screens/main/OutstationBookingScreen';
import RideDetailsScreen from '../screens/main/RideDetailsScreen';
import ReferralScreen from '../screens/main/ReferralScreen';
import LoyaltyScreen from '../screens/main/LoyaltyScreen';
import RedeemRewardScreen from '../screens/main/RedeemRewardScreen';
import BuyPointsScreen from '../screens/main/BuyPointsScreen';
import PinVerificationScreen from '../screens/main/PinVerificationScreen';

export type MainTabParamList = {
  HomeTab: undefined;
  ScheduledTab: undefined;
  RidesTab: undefined;
  ProfileTab: undefined;
};

export type HomeStackParamList = {
  Home: undefined;
  BookRide: { pickup?: { lat: number; lng: number; address: string }; destination?: { lat: number; lng: number; address: string } };
  ScheduleRide: { pickup?: { lat: number; lng: number; address: string }; destination?: { lat: number; lng: number; address: string } };
  MyScheduledRides: undefined;
  RideTracking: { rideId: number };
  PoolRide: { poolId: number; rideId: number };
  Subscription: undefined;
  SubscriptionDetails: undefined;
  Safety: undefined;
  SOS: { rideId?: number };
  TrustedContacts: undefined;
  FareSplit: { rideId: number };
  SplitRequest: { splitId: number };
  Rentals: { pickup?: { lat: number; lng: number; address: string } };
  RentalTracking: { rentalId: number };
  Outstation: undefined;
  OutstationBooking: {
    tripType: 'ONE_WAY' | 'ROUND_TRIP';
    fromCity: string;
    toCity: string;
    departureDate: string;
    returnDate?: string;
    vehicleType: 'SEDAN' | 'SUV' | 'PREMIUM';
    passengers: number;
    fareEstimate: any;
    routeId?: number;
    distance: number;
  };
  RideDetails: { ride: import('../store/rideStore').RideRecord };
  PinVerification: { ridePin: string; driverName: string };
  Referral: undefined;
  Loyalty: undefined;
  RedeemReward: {
    reward: {
      id: number;
      name: string;
      description: string;
      pointsCost: number;
      discountType: string;
      discountValue: number;
      maxDiscountValue: number | null;
      validDays: number;
      minimumTier: string | null;
      termsAndConditions?: string;
    };
    currentPoints: number;
  };
  BuyPoints: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <HomeStack.Screen
        name="BookRide"
        component={BookRideScreen}
        options={{ title: 'Book a Ride' }}
      />
      <HomeStack.Screen
        name="ScheduleRide"
        component={ScheduleRideScreen}
        options={{ title: 'Schedule Ride' }}
      />
      <HomeStack.Screen
        name="MyScheduledRides"
        component={ScheduledRidesScreen}
        options={{ title: 'Scheduled Rides' }}
      />
      <HomeStack.Screen
        name="RideTracking"
        component={RideTrackingScreen}
        options={{ title: 'Ride in Progress', headerBackVisible: false }}
      />
      <HomeStack.Screen
        name="Subscription"
        component={SubscriptionScreen}
        options={{ title: 'Subscription Plans' }}
      />
      <HomeStack.Screen
        name="SubscriptionDetails"
        component={SubscriptionDetailsScreen}
        options={{ title: 'My Subscription' }}
      />
      <HomeStack.Screen
        name="Safety"
        component={SafetyScreen}
        options={{ title: 'Safety' }}
      />
      <HomeStack.Screen
        name="SOS"
        component={SOSScreen}
        options={{ title: 'Emergency SOS', headerShown: false }}
      />
      <HomeStack.Screen
        name="TrustedContacts"
        component={TrustedContactsScreen}
        options={{ title: 'Trusted Contacts' }}
      />
      <HomeStack.Screen
        name="FareSplit"
        component={FareSplitScreen}
        options={{ title: 'Split Fare' }}
      />
      <HomeStack.Screen
        name="SplitRequest"
        component={SplitRequestScreen}
        options={{ title: 'Split Request' }}
      />
      <HomeStack.Screen
        name="PoolRide"
        component={PoolRideScreen}
        options={{ title: 'Pool Ride', headerBackVisible: false }}
      />
      <HomeStack.Screen
        name="Rentals"
        component={RentalsScreen}
        options={{ title: 'Car Rentals' }}
      />
      <HomeStack.Screen
        name="RentalTracking"
        component={RentalTrackingScreen}
        options={{ title: 'Rental in Progress', headerBackVisible: false }}
      />
      <HomeStack.Screen
        name="Outstation"
        component={OutstationScreen}
        options={{ title: 'Outstation Ride' }}
      />
      <HomeStack.Screen
        name="OutstationBooking"
        component={OutstationBookingScreen}
        options={{ title: 'Confirm Booking' }}
      />
      <HomeStack.Screen
        name="RideDetails"
        component={RideDetailsScreen}
        options={{ title: 'Ride Details' }}
      />
      <HomeStack.Screen
        name="Referral"
        component={ReferralScreen}
        options={{ title: 'Refer & Earn' }}
      />
      <HomeStack.Screen
        name="Loyalty"
        component={LoyaltyScreen}
        options={{ title: 'Rewards' }}
      />
      <HomeStack.Screen
        name="RedeemReward"
        component={RedeemRewardScreen}
        options={{ title: 'Redeem Reward' }}
      />
      <HomeStack.Screen
        name="BuyPoints"
        component={BuyPointsScreen}
        options={{ title: 'Buy Points' }}
      />
      <HomeStack.Screen
        name="PinVerification"
        component={PinVerificationScreen}
        options={{ title: 'Ride PIN', presentation: 'modal' }}
      />
    </HomeStack.Navigator>
  );
}

export default function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#6b7280',
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{
          headerShown: false,
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="ScheduledTab"
        component={ScheduledRidesScreen}
        options={{
          title: 'Scheduled',
          tabBarLabel: 'Scheduled',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="RidesTab"
        component={RidesScreen}
        options={{
          title: 'My Rides',
          tabBarLabel: 'Rides',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="car" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
