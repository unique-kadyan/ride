import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';

interface RideCardProps {
  status: 'searching' | 'assigned' | 'arrived' | 'on_trip' | 'completed';
  driver?: {
    name: string;
    rating: number;
    vehicleNumber: string;
    vehicleModel: string;
    eta?: number;
  };
  pickup: string;
  drop: string;
  fare?: number;
  onCallDriver?: () => void;
  onCancelRide?: () => void;
  onShareTrip?: () => void;
  onSos?: () => void;
}

export const RideCard: React.FC<RideCardProps> = ({
  status,
  driver,
  pickup,
  drop,
  fare,
  onCallDriver,
  onCancelRide,
  onShareTrip,
  onSos,
}) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (status === 'searching') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [status]);

  const getStatusMessage = () => {
    switch (status) {
      case 'searching':
        return { text: 'Finding your ride...', color: '#2563eb' };
      case 'assigned':
        return { text: `Arriving in ${driver?.eta || '--'} mins`, color: '#f59e0b' };
      case 'arrived':
        return { text: 'Driver has arrived', color: '#22c55e' };
      case 'on_trip':
        return { text: 'Enjoy your ride', color: '#2563eb' };
      case 'completed':
        return { text: 'Ride completed', color: '#22c55e' };
      default:
        return { text: '', color: '#6b7280' };
    }
  };

  const statusInfo = getStatusMessage();

  return (
    <View style={styles.container}>
      {/* Status Bar */}
      <View style={[styles.statusBar, { backgroundColor: statusInfo.color + '15' }]}>
        {status === 'searching' ? (
          <Animated.View
            style={[
              styles.statusDot,
              { backgroundColor: statusInfo.color, transform: [{ scale: pulseAnim }] },
            ]}
          />
        ) : (
          <View style={[styles.statusDot, { backgroundColor: statusInfo.color }]} />
        )}
        <Text style={[styles.statusText, { color: statusInfo.color }]}>
          {statusInfo.text}
        </Text>
      </View>

      {/* Driver Info */}
      {driver && status !== 'searching' && (
        <View style={styles.driverSection}>
          <View style={styles.driverAvatar}>
            <Text style={styles.driverInitial}>{driver.name[0]}</Text>
          </View>
          <View style={styles.driverInfo}>
            <Text style={styles.driverName}>{driver.name}</Text>
            <View style={styles.ratingRow}>
              <Text style={styles.ratingStar}>⭐</Text>
              <Text style={styles.ratingText}>{driver.rating}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.callButton} onPress={onCallDriver}>
            <Text style={styles.callIcon}>📞</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Vehicle Info */}
      {driver && status !== 'searching' && (
        <View style={styles.vehicleSection}>
          <Text style={styles.vehicleNumber}>{driver.vehicleNumber}</Text>
          <Text style={styles.vehicleModel}>{driver.vehicleModel}</Text>
        </View>
      )}

      {/* Route */}
      <View style={styles.routeSection}>
        <View style={styles.routePoint}>
          <View style={styles.pickupDot} />
          <Text style={styles.routeText} numberOfLines={1}>{pickup}</Text>
        </View>
        <View style={styles.routeLine} />
        <View style={styles.routePoint}>
          <View style={styles.dropDot} />
          <Text style={styles.routeText} numberOfLines={1}>{drop}</Text>
        </View>
      </View>

      {/* Fare */}
      {fare && (
        <View style={styles.fareSection}>
          <Text style={styles.fareLabel}>Estimated Fare</Text>
          <Text style={styles.fareAmount}>₹{fare}</Text>
        </View>
      )}

      {/* Actions */}
      <View style={styles.actions}>
        {status !== 'completed' && (
          <>
            <TouchableOpacity style={styles.actionButton} onPress={onShareTrip}>
              <Text style={styles.actionIcon}>📍</Text>
              <Text style={styles.actionText}>Share</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.sosButton]}
              onPress={onSos}
            >
              <Text style={styles.actionIcon}>🆘</Text>
              <Text style={[styles.actionText, styles.sosText]}>SOS</Text>
            </TouchableOpacity>

            {(status === 'searching' || status === 'assigned') && (
              <TouchableOpacity
                style={[styles.actionButton, styles.cancelButton]}
                onPress={onCancelRide}
              >
                <Text style={styles.actionIcon}>✕</Text>
                <Text style={[styles.actionText, styles.cancelText]}>Cancel</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  driverSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  driverAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  driverInitial: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  driverInfo: {
    flex: 1,
    marginLeft: 12,
  },
  driverName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  ratingStar: {
    fontSize: 12,
    marginRight: 4,
  },
  ratingText: {
    fontSize: 14,
    color: '#6b7280',
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#dcfce7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  callIcon: {
    fontSize: 20,
  },
  vehicleSection: {
    backgroundColor: '#f3f4f6',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  vehicleNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    letterSpacing: 1,
  },
  vehicleModel: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  routeSection: {
    marginBottom: 16,
  },
  routePoint: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pickupDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#22c55e',
    marginRight: 12,
  },
  dropDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ef4444',
    marginRight: 12,
  },
  routeLine: {
    width: 2,
    height: 20,
    backgroundColor: '#e5e7eb',
    marginLeft: 4,
    marginVertical: 4,
  },
  routeText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
  },
  fareSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    marginBottom: 16,
  },
  fareLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  fareAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    gap: 6,
  },
  actionIcon: {
    fontSize: 16,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  sosButton: {
    backgroundColor: '#fef2f2',
  },
  sosText: {
    color: '#ef4444',
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  cancelText: {
    color: '#ef4444',
  },
});

export default RideCard;
