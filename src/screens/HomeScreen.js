import React, { useState, useCallback } from 'react';
import { View, Text, Button, StyleSheet, FlatList } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getPantryItems, clearPantry } from '../utils/storage';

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

  const handleClear = async () => {
    await clearPantry();
    loadItems();
  };

  // This defines how each row looks
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.barcode}>{item.barcode}</Text>
      </View>
      <View>
        <Text style={styles.expiryLabel}>Expires:</Text>
        <Text style={styles.expiryDate}>{item.expiryDate}</Text>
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
          <Text style={styles.emptyText}>No items yet.</Text>
          <Text style={styles.emptyText}>Scan your first item!!</Text>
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
        <Button title="Scan New Item" onPress={() => navigation.navigate('Scan')} />
        <Button title="Clear List (Dev)" color="red" onPress={handleClear} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee', marginTop: 40 },
  title: { fontSize: 28, fontWeight: 'bold' },
  subtitle: { fontSize: 16, color: '#666' },
  list: { padding: 15 },
  card: { 
    backgroundColor: '#fff', 
    padding: 15, 
    borderRadius: 10, 
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 3
  },
  itemName: { fontSize: 18, fontWeight: '600' },
  barcode: { fontSize: 12, color: '#999' },
  expiryLabel: { fontSize: 12, color: '#666', textAlign: 'right' },
  expiryDate: { fontSize: 16, fontWeight: 'bold', color: '#d32f2f', textAlign: 'right' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 18, color: '#ccc' },
  footer: { padding: 20, backgroundColor: '#fff' }
});