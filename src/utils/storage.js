import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@freshtrack_inventory';

export const saveItemToPantry = async (newItem) => {
  try {
    const existingData = await AsyncStorage.getItem(STORAGE_KEY);
    let currentList = existingData ? JSON.parse(existingData) : [];
    
    const index = currentList.findIndex(item => 
      item.name.toLowerCase() === newItem.name.toLowerCase().trim() && 
      item.expiryDate === newItem.expiryDate
    );

    if (index >= 0) {
      const currentQty = currentList[index].quantity || 1;
      const addedQty = newItem.quantity || 1;

      currentList[index].quantity = currentQty + addedQty;
    } else {
      newItem.quantity = newItem.quantity || 1;
      currentList.push(newItem);
    }

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(currentList));
    return true;
  } catch (error) {
    console.error("Save Error:", error);
    return false;
  }
};

export const getPantryItems = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    return jsonValue ? JSON.parse(jsonValue) : [];
  } catch (error) {
    console.error("Load Error:", error);
    return [];
  }
};
