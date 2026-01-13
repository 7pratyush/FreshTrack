import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { saveItemToPantry } from '../utils/storage';
import QuantitySelector from '../components/QuantitySelector';
import { scheduleExpiryNotifications } from '../utils/notificationHelper';
import ExpiryDatePicker from '../components/ExpiryDatePicker';
import { formatDate } from '../utils/dateHelper';
import { colors } from '../utils/colors';

export default function ManualScreen({ navigation }) {
  const [name, setName] = useState('');
  const [date, setDate] = useState(new Date());
  const [quantity, setQuantity] = useState(1);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Missing Info", "Please enter a product name.");
      return;
    }

    try {
      const notifIds = await scheduleExpiryNotifications(name, date.toISOString());

      // Create the item object
      const newItem = {
        id: Date.now().toString(),
        name: name,
        // Using a fake barcode for manual items so they don't crash the logic
        barcode: "MANUAL-" + Date.now().toString(),
        image: null,
        expiryDate: formatDate(date),
        scannedAt: new Date().toISOString(),
        notificationIds: notifIds || [],
        quantity: quantity,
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
    } catch (error) {
      console.error("Manual Save Error:", error);
      Alert.alert("Error", "An unexpected error occurred.");
    }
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
      
      {/* Date Picker Button (Android) or Inline Picker (iOS) */}
      <ExpiryDatePicker 
        date={date} 
        onDateChange={setDate} 
      />

      <View style={styles.spacer} />

      <QuantitySelector 
        quantity={quantity} 
        onQuantityChange={setQuantity}
      />

      <View style={styles.spacer} />

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>Save Item</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 20, 
    backgroundColor: '#fff' 
  },

  label: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    marginTop: 20, 
    marginBottom: 5,
    color: colors.textHighlight 
  },

  input: { 
    borderWidth: 1, 
    borderColor: colors.border, 
    padding: 15, 
    borderRadius: 10, 
    fontSize: 16, 
    backgroundColor: colors.inputBg 
  },
  
  spacer: { marginTop: 30 },

  saveBtn: { 
    backgroundColor: colors.primary, 
    padding: 18, 
    borderRadius: 12, 
    alignItems: 'center', 
    marginBottom: 10 
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  }
});