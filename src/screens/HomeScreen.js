import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getPantryItems } from '../utils/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cancelItemNotifications } from '../utils/notificationHelper';
import { colors } from '../utils/colors';
import { Ionicons } from '@expo/vector-icons';

const ProductAvatar = ({ imageUri, name, style }) => {
  if (imageUri) {
    return <Image source={{ uri: imageUri }} style={style} />;
  }

  return (
    <View style={[style, styles.avatarFallback]}>
      <Text style={styles.avatarText}>
        {name ? name.charAt(0).toUpperCase() : "?"}
      </Text>
    </View>
  );
};

export default function HomeScreen({ navigation }) {
  const [items, setItems] = useState([]);

  // Load data whenever the screen comes into focus (e.g., after scanning)
  useFocusEffect(
    useCallback(() => {
      loadItems();
    }, [])
  );

  const loadItems = async () => {
    const data = await getPantryItems();
    setItems(data);
  };

  const deleteItem = async (id) => {
    Alert.alert(
      "Delete Item",
      "Are you sure you want to delete this item?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Yes, Delete",
          style: "destructive",
          onPress: async () => {
            const itemToDelete = items.find(i => i.id === id);
            if (itemToDelete && itemToDelete.notificationIds) {
              await cancelItemNotifications(itemToDelete.notificationIds);
            }

            const newStats = items.filter(item => item.id !== id);
            setItems(newStats);
            await AsyncStorage.setItem('@freshtrack_inventory', JSON.stringify(newStats));
          }
        }
      ]
    );
  };

  // This defines how each row looks
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      {/* 1. PRODUCT IMAGE (If available) */}
      <ProductAvatar 
        imageUri={item.image} 
        name={item.name} 
        style={styles.productImage} 
      />

      {/* 2. TEXT INFO */}
      <View style={styles.infoContainer}>
        <View style={styles.nameRow}>
          <Text style={styles.itemName} numberOfLines={1}>{item.name.trim()}</Text>

          {(item.quantity) && (
            <View style={styles.quantityBadge}>
              <Text style={styles.quantityText}>x{item.quantity}</Text>
            </View>
          )}
        </View>

        <Text style={styles.expiryLabel}>
          Expires: <Text style={styles.expiryDate}>{item.expiryDate}</Text>
        </Text>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {/* 3. EDIT BUTTON */}
        <TouchableOpacity onPress={() => navigation.navigate('EditItem', { item })} style={styles.editBtn}>
          <Ionicons name="brush" size={24} color={colors.textHighlight} />
        </TouchableOpacity>

        {/* 4. DELETE BUTTON */}
        <TouchableOpacity onPress={() => deleteItem(item.id)} style={styles.deleteBtn}>
          <Ionicons name="trash" size={24} color='#fff' />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      
      {/* HEADER SECTION */}
      <View style={styles.header}>
        <Text style={styles.title}>My Inventory</Text>
        <Text style={styles.subtitle}>{items.length} items tracked</Text>
      </View>

      {/* LIST SECTION */}
      {items.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyText}>Your inventory is empty.</Text>
          <Text style={styles.emptyText}>Scan items to track freshness!!</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          renderItem={renderItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.list}
        />
      )}

      {/* BUTTONS */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.scanButton} onPress={() => navigation.navigate('Scan')}>
          <Text style={styles.scanButtonText}>+ Scan New Item</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.manualButton} onPress={() => navigation.navigate('Manual')}>
          <Text style={styles.manualButtonText}>Enter Manually</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },

  quantityBadge: {
    backgroundColor: colors.secondary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 4,
    marginBottom: 4,
  },
  quantityText: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: 12,
  },

  container: { 
    flex: 1, 
    backgroundColor: colors.screenBackground
  },

  header: { 
    paddingTop: 20, 
    paddingBottom: 20, 
    paddingHorizontal: 20, 
    backgroundColor: '#fff', 
    borderBottomWidth: 1, 
    borderBottomColor: '#E5E5EA' 
  },

  title: { 
    fontSize: 32, 
    fontWeight: '800', 
    color: colors.textHighlight 
  },

  subtitle: { 
    fontSize: 16, 
    color: colors.textMain, 
    marginTop: 5 
  },
  
  list: { padding: 15 },

  card: { 
    backgroundColor: colors.cardBackground, 
    padding: 15, 
    borderRadius: 16, 
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000', 
    shadowOpacity: 0.05, 
    shadowRadius: 10, 
    shadowOffset: { width: 0, height: 4 }, 
    elevation: 3
  },
  
  productImage: { 
    width: 50, 
    height: 50, 
    borderRadius: 12,
    marginRight: 15, 
  },

  avatarFallback: {
    backgroundColor: colors.secondary, 
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textHighlight,
  },

  infoContainer: { flex: 1 },

  itemName: { 
    fontSize: 17, 
    fontWeight: '600', 
    color: colors.textHighlight, 
    marginBottom: 4 
  },

  expiryLabel: { 
    fontSize: 14, 
    color: '#8E8E93' 
  },
  expiryDate: { 
    color: colors.danger, 
    fontWeight: 'bold' 
  },

  editBtn: { 
    padding: 10, 
    backgroundColor: colors.secondary, 
    borderRadius: 20, 
    marginEnd: 2 
  },
  editText: { fontSize: 18 },
  
  deleteBtn: { 
    padding: 10, 
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.danger, 
    borderRadius: 20 
  },
  deleteText: { fontSize: 18 },

  emptyState: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginTop: 50 
  },
  emptyIcon: { 
    fontSize: 60, 
    marginBottom: 20 
  },
  emptyText: { 
    fontSize: 20, 
    fontWeight: '600', 
    color: '#1C1C1E' 
  },
  emptySubText: { 
    fontSize: 16, 
    color: '#8E8E93', 
    marginTop: 5 
  },
  
  footer: { 
    padding: 20, 
    backgroundColor: 'transparent' 
  },
  
  scanButton: { 
    backgroundColor: colors.primary, 
    padding: 18, 
    borderRadius: 12, 
    alignItems: 'center',
    shadowColor: '#000', 
    shadowOpacity: 0.2, 
    shadowRadius: 8, 
    shadowOffset: { width: 0, height: 4 },
    elevation: 6
  },
  scanButtonText: { 
    color: '#fff', 
    fontSize: 18, 
    fontWeight: 'bold' 
  },

  manualButton: { 
    marginTop: 15,
    paddingVertical: 15, 
    paddingHorizontal: 20,
    borderRadius: 12, 
    borderWidth: 2,         
    borderColor: colors.secondary, 
    backgroundColor: 'transparent',
    alignItems: 'center',
  },
  manualButtonText: { 
    color: colors.primary, 
    fontSize: 16, 
    fontWeight: '700' 
  }
});