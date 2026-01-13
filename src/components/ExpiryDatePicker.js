import { useState } from 'react';
import { View, Text, TouchableOpacity, Platform, StyleSheet } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { formatDate } from '../utils/dateHelper';

export default function ExpiryDatePicker({ date, onDateChange }) {
  const [show, setShow] = useState(false);

  const handleChange = (event, selectedDate) => {
    // Android requires closing the picker manually
    setShow(Platform.OS === 'ios'); 
    if (selectedDate) {
      onDateChange(selectedDate);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Expiry Date</Text>
      
      {/* The Clickable Box */}
      {Platform.OS === 'android' && (
        <TouchableOpacity style={styles.dateButton} onPress={() => setShow(true)}>
            <Text style={styles.dateText}>{formatDate(date)}</Text>
            <Text style={{ fontSize: 20 }}>📅</Text>
        </TouchableOpacity>
      )}

      {/* The Actual Picker */}
      {(show || Platform.OS === 'ios') && (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          onChange={handleChange}
          minimumDate={new Date()}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 20 },

  label: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    marginTop: 20, 
    marginBottom: 5,
    color: '#333'
  },
  
  dateButton: {
    backgroundColor: '#F9FAFB', 
    borderWidth: 1, 
    borderColor: '#E5E7EB', 
    borderRadius: 10, 
    padding: 15, 
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  dateText: { 
    fontSize: 16, 
    color: '#000' 
  },
});