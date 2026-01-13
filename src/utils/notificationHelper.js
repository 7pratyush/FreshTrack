import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function registerForPushNotificationsAsync() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
        name: 'Expiry Alerts',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
    });
  }

  const { status: existingStaus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStaus;

  if (existingStaus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    Alert.alert('Permission Required', 'Please enable notifications in Settings to get Expiry Alerts.');
    return;
  }
}

export async function scheduleExpiryNotifications(itemName, expiryDateString) {
  const notificationIds = [];

  try {
    let expiryDate;

    if (typeof expiryDateString === 'string' && expiryDateString.includes('/')) {
      const [day, month, year] = expiryDateString.split('/');
      expiryDate = new Date(year, month - 1, day); 
    } else {
      expiryDate = new Date(expiryDateString);
    }

    const oneDayBefore = new Date(expiryDate);
    oneDayBefore.setDate(expiryDate.getDate() - 1);
    oneDayBefore.setHours(9, 0, 0, 0); // Set to 9 AM

    const twoDaysBefore = new Date(expiryDate);
    twoDaysBefore.setDate(expiryDate.getDate() - 2);
    twoDaysBefore.setHours(9, 0, 0, 0); // Set to 9 AM

    const now = new Date();

    if (twoDaysBefore > now) {
      const id1 = await Notifications.scheduleNotificationAsync({
        content: {
          title: "⚠️ Use it Up!",
          body: `${itemName} expires in 2 days!`,
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: twoDaysBefore,
        },
      });
      notificationIds.push(id1);
    }

    if (oneDayBefore > now) {
      const id2 = await Notifications.scheduleNotificationAsync({
        content: {
          title: "🚨 Urgent Expiry Warning",
          body: `${itemName} expires tomorrow. Plan your meal!`,
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: oneDayBefore,
        },
      });
      notificationIds.push(id2);
    }
    return notificationIds;

  } catch (error) {
    console.error("Scheduling Notification Error:", error);
    return [];
  }
}

export async function cancelItemNotifications(notificationIds) {
  if (!notificationIds || notificationIds.length === 0) return;

  try {
    for (const id of notificationIds) {
      await Notifications.cancelScheduledNotificationAsync(id);
    }
  } catch (error) {
    console.error("Error cancelling notifications:", error);
  }
}