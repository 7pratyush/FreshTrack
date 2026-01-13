import { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Image, Alert, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import QuantitySelector from '../components/QuantitySelector';
import { scheduleExpiryNotifications, cancelItemNotifications } from '../utils/notificationHelper';
import ExpiryDatePicker from '../components/ExpiryDatePicker';
import { formatDate, parseDate } from '../utils/dateHelper';
import { colors } from '../utils/colors';

export default function EditItemScreen({ route, navigation }) {
  const { item } = route.params;

  const [name, setName] = useState(item.name);
  const [image, setImage] = useState(item.image);
  const [quantity, setQuantity] = useState(item.quantity || 1);

  const [dateObject, setDateObject] = useState(() => parseDate(item.expiryDate));

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const saveChanges = async () => {
    if (!name) {
      Alert.alert("Error", "Name is required!");
      return;
    }

    try {
      if (item.notificationIds) {
        await cancelItemNotifications(item.notificationIds);
      }

      const newNotifIds = await scheduleExpiryNotifications(name, dateObject.toISOString());

      const finalDateString = formatDate(dateObject);

      const existingData = await AsyncStorage.getItem('@freshtrack_inventory');
      let items = existingData ? JSON.parse(existingData) : [];

      const updatedItems = items.map((i) => {
        if (i.id === item.id) {
          return { 
            ...i, 
            name: name, 
            expiryDate: finalDateString, 
            image: image,
            quantity: quantity,
            notificationIds: newNotifIds
          };
        }
        return i;
      });

      await AsyncStorage.setItem('@freshtrack_inventory', JSON.stringify(updatedItems));

      Alert.alert("Success", "Item updated successfully!", [
        { text: "OK", onPress: () => navigation.goBack() }
      ]);

    } catch (error) {
      Alert.alert("Error", "Failed to save changes.");
      console.error(error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.headerTitle}>Edit Item</Text>

      <View style={styles.imageContainer}>
        {image ? (
          <Image source={{ uri: image }} style={styles.previewImage} />
        ) : (
          <View style={[styles.previewImage, styles.placeholder]}>
            <Text style={{ fontSize: 40 }}>{name.charAt(0)}</Text>
          </View>
        )}
        
        <TouchableOpacity style={styles.changeImgBtn} onPress={pickImage}>
          <Text style={styles.btnText}>Change Image</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Product Name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="e.g. Milk"
        />

        <ExpiryDatePicker 
          date={dateObject} 
          onDateChange={setDateObject}
        />

        <QuantitySelector 
          quantity={quantity} 
          onQuantityChange={setQuantity}
        />
        
        <TouchableOpacity style={styles.saveBtn} onPress={saveChanges}>
          <Text style={styles.saveBtnText}>Save Changes</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#fff', 
    padding: 20 
  },

  headerTitle: { 
    fontSize: 28, 
    fontWeight: 'bold', 
    marginBottom: 20, 
    textAlign: 'center', 
    marginTop: 40,
    color: colors.textHighlight
  },
  
  imageContainer: { 
    alignItems: 'center', 
    marginBottom: 30 
  },
  previewImage: { 
    width: 120, 
    height: 120, 
    borderRadius: 60, 
    marginBottom: 10, 
    backgroundColor: '#eee', 
    justifyContent:'center', 
    alignItems:'center' 
  },
  placeholder: { backgroundColor: colors.secondary },
  
  changeImgBtn: { 
    backgroundColor: colors.secondary, 
    paddingVertical: 8, 
    paddingHorizontal: 16, 
    borderRadius: 20 
  },
  btnText: { 
    color: colors.primary, 
    fontWeight: '600' 
  },

  form: { flex: 1 },
  label: { 
    fontSize: 16, 
    fontWeight: '600', 
    marginBottom: 5, 
    color: colors.textMain 
  },
  input: { 
    backgroundColor: colors.inputBg, 
    borderWidth: 1, 
    borderColor: colors.border, 
    borderRadius: 10, 
    padding: 15, 
    fontSize: 16, 
    marginBottom: 20 
  },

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
    fontWeight: 'bold' 
  },
  
  cancelBtn: { 
    padding: 15, 
    alignItems: 'center',
    marginBottom: 30 
  },
  cancelBtnText: { 
    color: '#6B7280', 
    fontSize: 16 
  }
});