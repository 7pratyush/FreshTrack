import { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, TouchableOpacity, Alert, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { saveItemToPantry } from '../utils/storage';
import { scheduleExpiryNotifications } from '../utils/notificationHelper';

export default function ManualScreen({ navigation }) {
  const [name, setName] = useState('');
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);

  const formatDate = (rawDate) => {
    const day = String(rawDate.getDate()).padStart(2, '0');
    const month = String(rawDate.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const year = rawDate.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Missing Info", "Please enter a product name.");
      return;
    }

    // Create the item object
    const newItem = {
      id: Date.now().toString(),
      name: name,
      // Use a fake barcode for manual items so they don't crash the logic
      barcode: "MANUAL-" + Date.now().toString(),
      // Use a generic manual icon
      image: "https://img.icons8.com/color/96/cookie.png",
      expiryDate: formatDate(date), // Format: DD/MM/YYYY
      scannedAt: new Date().toISOString(),
    };

    const success = await saveItemToPantry(newItem);
    
    if (success) {
      await scheduleExpiryNotifications(name, date.toISOString());
      
      Alert.alert("Saved!", `${name} added to pantry.`, [
        { text: "OK", onPress: () => navigation.navigate('Home', { refresh: true }) }
      ]);
    } else {
      Alert.alert("Error", "Could not save item.");
    }
  };

  const onChangeDate = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShowPicker(Platform.OS === 'ios'); // Keep open on iOS, close on Android
    setDate(currentDate);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Product Name</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., Pizza"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Expiry Date</Text>
      
      {/* Date Picker Button (Android) or Inline Picker (iOS) */}
      {Platform.OS === 'android' && (
        <TouchableOpacity style={styles.dateButton} onPress={() => setShowPicker(true)}>
          <Text style={styles.dateText}>{formatDate(date)}</Text>
        </TouchableOpacity>
      )}

      {(showPicker || Platform.OS === 'ios') && (
        <DateTimePicker
          testID="dateTimePicker"
          value={date}
          mode="date"
          display="default"
          onChange={onChangeDate}
          minimumDate={new Date()} // Can't pick yesterday
        />
      )}

      <View style={styles.spacer} />

      <Button title="Save Item" onPress={handleSave} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  label: { fontSize: 16, fontWeight: 'bold', marginTop: 20, marginBottom: 5 },
  input: { 
    borderWidth: 1, borderColor: '#ddd', padding: 15, borderRadius: 10, fontSize: 16, backgroundColor: '#f9f9f9' 
  },
  dateButton: {
    padding: 15, backgroundColor: '#eee', borderRadius: 10, alignItems: 'center'
  },
  dateText: { fontSize: 18, fontWeight: '600' },
  spacer: { marginTop: 30 }
});