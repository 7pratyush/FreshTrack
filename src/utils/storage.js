// File: src/utils/storage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@freshtrack_inventory';

export const saveItemToPantry = async (newItem) => {
  try {
    const existingData = await AsyncStorage.getItem(STORAGE_KEY);
    let currentList = existingData ? JSON.parse(existingData) : [];
    
    const index = currentList.findIndex(item => item.barcode === newItem.barcode);

    if (index !== -1) {
      console.log("Duplicate found. Updating item.");
      currentList.splice(index, 1); 
    }
    
    const updatedList = [newItem, ...currentList];
    
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
    return true;
  } catch (error) {
    console.error("Save Error:", error);
    return false;
  }
};

export const getPantryItems = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (error) {
    console.error("Load Error:", error);
    return [];
  }
};

export const clearPantry = async () => {
  await AsyncStorage.removeItem(STORAGE_KEY);
};