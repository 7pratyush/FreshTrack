import { useState, useRef } from 'react';
import { View, Text, StyleSheet, Button, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { analyzeImage } from '../services/azureVision';
import { findDateInText } from '../utils/dateFinder';
import { getProductFromBarcode } from '../services/productService';
import { saveItemToPantry } from '../utils/storage';
import { scheduleExpiryNotifications } from '../utils/notificationHelper';
import { speakText } from '../services/azureSpeech';

export default function ScanScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('barcode');
  const [productData, setProductData] = useState(null);

  const cameraRef = useRef(null);

  if (!permission) {
    return <View />;  //Camera is still loading
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>We need your permission to use the camera</Text>
        <Button title="Grant Permission" onPress={requestPermission} />
      </View>
    );
  }

  const handleBarcodeScanned = async ({ type, data }) => {
    if (step === 'barcode' && !loading) {
      setLoading(true);
      //Simulate looking up product name.
      //Identify product from barcode
      const info = await getProductFromBarcode(data);  

      setProductData({ name: info.name, barcode: data, image: info.image || null });
      Alert.alert("Product Found", `${info.name}\nNow scan the expiry date.`);
      
      setLoading(false);
      setStep('date');
    }
  };

  const takePicture = async () => {
    if (cameraRef.current && !loading) {
      try {
        setLoading(true);

        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.5,
          skipProcessing: true,
        });

        const azureResult = await analyzeImage(photo.uri);
        const detectedDate = findDateInText(azureResult);

        if (detectedDate) {
          //Create the Item Object
          const newItem = {
            id: Date.now().toString(),
            name: productData.name,
            barcode: productData.barcode,
            image: productData.image || null,
            expiryDate: detectedDate,
            scannedAt: new Date().toISOString(),
          };

          const notifIds = await scheduleExpiryNotifications(newItem.name, newItem.expiryDate);

          const finalItem = { ...newItem, notificationIds: notifIds };
          //Save to storage
          await saveItemToPantry(finalItem);

          let dateObj = new Date(detectedDate);

          if (detectedDate.includes('/')) {
            const parts = detectedDate.split('/');
            if (parts.length === 3 && parseInt(parts[0]) > 12) {
              dateObj = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
            }
          }

          let speechDate;

          if (!isNaN(dateObj.getTime())) {
            speechDate = dateObj.toLocaleDateString('en-US', { 
              month: 'long', 
              day: 'numeric',
              year: 'numeric'
            });
          } else {
            speechDate = detectedDate; 
          }

          speakText(`${finalItem.name} saved. Expires ${speechDate}`);

          Alert.alert(
            "Saved!!", 
            `${finalItem.name}\n${detectedDate}`,
            [
              { text: "Back to Home", 
                onPress: () => {
                  resetScan();
                  navigation.navigate('Home', { refresh: true });
                }
              },
              { text: "Scan Another", onPress: resetScan }
            ]
          );
        } else {
          speakText("No date found. Please scan again.");
          Alert.alert("No Date Found", "Please try again.");
        }

      } catch (error) {
        console.error("Camera/Azure error:", error);
        speakText("An error occurred.");
        Alert.alert("Error", error.message || "An error occurred while processing the image.");
      
      } finally {
        setLoading(false);
      }
    }
  };

  const resetScan = () => {
    setStep('barcode');
    setProductData(null);
  };

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        ref={cameraRef}
        onBarcodeScanned={step === 'barcode' ? handleBarcodeScanned : undefined}
        barcodeScannerSettings={{
          barcodeTypes: ["qr", "ean13", "ean8", "upc_a", "upc_e", "code128"],
        }}
      />

      <View style={styles.overlay}>
        {/* Top Instructions Banner */}
        <View style={styles.header}>
          <Text style={styles.headerText}>
            {step === 'barcode' ? "Scan Product Barcode" : "Scan Expiry Date"}
          </Text>
        </View>

        {/* Bottom Action Button */}
        <View style={styles.buttonContainer}>
          {loading ? (
            <ActivityIndicator size="large" color="#fff" />
          ) : (
            step === 'date' && (
            <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
              <Text style={styles.text}>SNAP DATE</Text>
            </TouchableOpacity>
            )
          )}

          {/* Reset / Cancel Button */}
          {step === 'date' && !loading && (
            <TouchableOpacity style={styles.resetButton} onPress={resetScan}>
              <Text style={styles.smallText}>CANCEL</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    justifyContent: 'center' 
  },

  message: { 
    textAlign: 'center', 
    paddingBottom: 10 
  },

  overlay: {
    flex: 1,
    justifyContent: 'space-between',
    backgroundColor: 'transparent'
  },

  header: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 20,
    alignItems: 'center',
    marginTop: 40,
  },
  headerText: { 
    color: '#fff', 
    fontSize: 18, 
    fontWeight: 'bold' 
  },

  buttonContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },

  captureButton: {
    backgroundColor: 'white',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 30,
    marginBottom: 10,
  },

  resetButton: {
    backgroundColor: 'rgba(255,0,0,0.7)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
  },

  text: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    color: 'black' 
  },

  smallText: { 
    fontSize: 14, 
    color: 'white' 
  },
});