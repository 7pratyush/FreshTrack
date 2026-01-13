import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function QuantitySelector({ quantity, onQuantityChange, min = 1 }) {
  const increase = () => {
    onQuantityChange(quantity + 1);
  };

  const decrease = () => {
    if (quantity > min) {
      onQuantityChange(quantity - 1);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Quantity</Text>
      
      <View style={styles.controls}>
        {/* MINUS BUTTON */}
        <TouchableOpacity style={styles.btn} onPress={decrease}>
          <Text style={styles.btnText}>-</Text>
        </TouchableOpacity>

        {/* NUMBER */}
        <Text style={styles.value}>{quantity}</Text>

        {/* PLUS BUTTON */}
        <TouchableOpacity style={styles.btn} onPress={increase}>
          <Text style={styles.btnText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 20 },

  label: { 
    fontSize: 16, 
    fontWeight: '600', 
    marginBottom: 10, 
    color: '#333' 
},
  
  controls: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'flex-start' 
  },
  
  btn: { 
    width: 44, 
    height: 44, 
    backgroundColor: '#E0E7FF', 
    borderRadius: 22, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  btnText: { 
    fontSize: 24, 
    color: '#4F46E5', 
    fontWeight: 'bold', 
    lineHeight: 28 
},
  
  value: { 
    fontSize: 22, 
    fontWeight: 'bold', 
    marginHorizontal: 20, 
    minWidth: 20, 
    textAlign: 'center',
    color: '#000'
  },
});