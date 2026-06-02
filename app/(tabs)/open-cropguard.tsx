import { View, Text, StyleSheet, Alert, Linking } from "react-native";
import { useEffect } from "react";

const CROP_GUARD_URL = "exp://192.168.0.106:8082";

export default function OpenCropGuard() {
  useEffect(() => {
    const openApp = async () => {
      try {
        await Linking.openURL(CROP_GUARD_URL);
      } catch (error) {
        Alert.alert("Error", "CropGuard app is not installed");
      }
    };

    openApp();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Opening CropGuard App...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
  },
  text: {
    fontSize: 18,
    textAlign: "center",
  },
});
