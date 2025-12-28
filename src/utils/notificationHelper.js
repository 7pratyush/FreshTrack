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
            await Notifications.scheduleNotificationAsync({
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
            console.log(`Scheduled 2-day warning for ${itemName}`);
        }

        if (oneDayBefore > now) {
            await Notifications.scheduleNotificationAsync({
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
            console.log(`Scheduled 1-day warning for ${itemName}`);
        }
    } catch (error) {
        console.error("Scheduling Notification Error:", error);
    }
}