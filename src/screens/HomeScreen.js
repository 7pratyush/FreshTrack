import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
  subtitle: { fontSize: 16, color: '#666', marginBottom: 20 },
});

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to FreshTrack</Text>
      <Text style={styles.subtitle}>Reduce waste. Save money.</Text>
      
      <Button 
        title="Start Scanning" 
        onPress={() => navigation.navigate('Scan')} 
      />
    </View>
  );
}