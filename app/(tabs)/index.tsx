import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Animated,
  Easing,
  Linking
} from "react-native";

import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useState, useEffect } from "react";
import { useLanguage } from '@/contexts/LanguageContext';

export default function Home() {

  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const [weather, setWeather] = useState<any>(null);
  const [currentIconIndex, setCurrentIconIndex] = useState(0);
  const fadeAnim = useState(new Animated.Value(1))[0];
  const ringAnim = useState(new Animated.Value(0))[0];

  // Animated fruit/crop icons for loading
  const loadingIcons = ["🍎", "🍌", "🍊", "🥕", "🌽", "🥔", "🍅", "🥦", "🌾", "🥭"];

  // Animation for icon changes
  useEffect(() => {
    if (loading) {
      const interval = setInterval(() => {
        Animated.sequence([
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start();

        setCurrentIconIndex((prev) => (prev + 1) % loadingIcons.length);
      }, 600);

      return () => clearInterval(interval);
    }
  }, [loading, fadeAnim]);

  useEffect(() => {
    Animated.loop(
      Animated.timing(ringAnim, {
        toValue: 1,
        duration: 9000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, [ringAnim]);

  /* ------------------------------
  WEATHER API
  --------------------------------*/

  const fetchWeather = async () => {
    try {
      const res = await fetch(
        "https://api.openweathermap.org/data/2.5/weather?q=Bangalore&units=metric&appid=468cfa6c2be7eccf89f4f59a951744c4"
      );

      const data = await res.json();

      setWeather({
        temp: data.main.temp,
        condition: data.weather[0].main
      });

    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchWeather();

    // auto refresh every 5 min
    const interval = setInterval(fetchWeather, 300000);

    return () => clearInterval(interval);
  }, []);

  /* ------------------------------
  IMAGE PICKER
  --------------------------------*/

  const openCamera = async () => {

    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      alert("Camera permission required");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1
    });

    if (!result.canceled) {
      sendToBackend(result.assets[0].uri);
    }
  };

  const openGallery = async () => {

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      alert("Gallery permission required");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1
    });

    if (!result.canceled) {
      sendToBackend(result.assets[0].uri);
    }
  };

  const pickImage = () => {

    Alert.alert(
      "Select Image",
      "Choose image source",
      [
        { text: "Camera", onPress: openCamera },
        { text: "Gallery", onPress: openGallery },
        { text: "Cancel", style: "cancel" }
      ]
    );
  };

  /* ------------------------------
  OPEN SECOND APP
  --------------------------------*/

  const openFarmerApp = async () => {
    try {
      await Linking.openURL("farmerapp://");
    } catch (error) {
      Alert.alert("Error", "Farmer app is not installed");
    }
  };

  /* ------------------------------
  BACKEND
  --------------------------------*/

  const sendToBackend = async (uri: string) => {

    setLoading(true);

    const formData = new FormData();

    formData.append("file", {
      uri,
      name: "image.jpg",
      type: "image/jpeg"
    } as any);

    try {

      const response = await fetch(
        "https://agrivision-backend-3qkr.onrender.com/predict",
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      router.push({
        pathname: "/result",
        params: {
          result: JSON.stringify(data),
          image: uri
        }
      });

    } catch (error) {

      console.log(error);
      alert("Error connecting to server");

    }

    setLoading(false);
  };

  const ringRotate = ringAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"]
  });

  /* ------------------------------
  UI
  --------------------------------*/

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.appName}>🌱 AgriCropCare</Text>
        <View style={styles.languageRow}>
          {["en", "hi", "mr", "kn"].map((lang) => (
            <TouchableOpacity
              key={lang}
              onPress={() => setLanguage(lang)}
              style={[
                styles.langButton,
                language === lang && styles.langActive
              ]}
            >
              <Text style={styles.langText}>
                {lang === "en" && "EN"}
                {lang === "hi" && "हिं"}
                {lang === "mr" && "म"}
                {lang === "kn" && "ಕ"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* WEATHER */}
      <View style={styles.weatherCard}>
        {weather ? (
          <>
            <Text style={styles.weatherTemp}>
              🌡️ {weather.temp}°C
            </Text>
            <Text style={styles.weatherCondition}>
              {weather.condition}
            </Text>
          </>
        ) : (
          <Text style={styles.weatherLoading}>Loading weather...</Text>
        )}
      </View>

      {/* WELCOME SECTION */}
      <View style={styles.welcomeSection}>
        <Text style={styles.welcomeTitle}>Crop Analysis</Text>
        <Text style={styles.welcomeDesc}>
          Scan your crop leaf to detect diseases and get instant remedies
        </Text>
      </View>

      {/* SCAN BUTTON */}
      <TouchableOpacity
        style={styles.scanButton}
        onPress={pickImage}
      >
        <Text style={styles.scanIcon}>📷</Text>
        <Text style={styles.scanText}>{t('scan')}</Text>
      </TouchableOpacity>

      {/* LOADING STATE */}
      {loading && (
        <View style={styles.loadingContainer}>
          <Animated.Text style={[styles.loadingIcon, { opacity: fadeAnim }]}>
            {loadingIcons[currentIconIndex]}
          </Animated.Text>
          <Text style={styles.loadingText}>Analyzing your crop...</Text>
        </View>
      )}

      {/* FEATURES SECTION */}
      <View style={styles.featuresSection}>
        <Text style={styles.featuresSectionTitle}>Features</Text>
        <View style={styles.featureCard}>
          <Text style={styles.featureIcon}>🔍</Text>
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>Disease Detection</Text>
            <Text style={styles.featureDesc}>AI-powered leaf analysis</Text>
          </View>
        </View>
        <View style={styles.featureCard}>
          <Text style={styles.featureIcon}>💊</Text>
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>Smart Remedies</Text>
            <Text style={styles.featureDesc}>Organic & chemical solutions</Text>
          </View>
        </View>
        <View style={styles.featureCard}>
          <Text style={styles.featureIcon}>🌦️</Text>
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>Weather Updates</Text>
            <Text style={styles.featureDesc}>Real-time environmental data</Text>
          </View>
        </View>
      </View>

      {/* ENVIRONMENTAL FACTORS BUTTON */}
      <TouchableOpacity
        style={styles.envButton}
        onPress={openFarmerApp}
      >
        <Text style={styles.envButtonIcon}>🌿</Text>
        <Text style={styles.envButtonText}>Environmental Factors</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA"
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E8E8E8"
  },

  appName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#2E7D32"
  },

  languageRow: {
    flexDirection: "row",
    gap: 8
  },

  langButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: "#F0F0F0",
    borderWidth: 1,
    borderColor: "#DDD"
  },

  langActive: {
    backgroundColor: "#2E7D32",
    borderColor: "#2E7D32"
  },

  langText: {
    fontWeight: "600",
    fontSize: 12,
    color: "#333"
  },

  weatherCard: {
    marginHorizontal: 20,
    marginTop: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#2E7D32",
    elevation: 2
  },

  weatherTemp: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111"
  },

  weatherCondition: {
    fontSize: 14,
    color: "#666",
    marginTop: 4
  },

  weatherLoading: {
    fontSize: 14,
    color: "#999"
  },

  welcomeSection: {
    marginHorizontal: 20,
    marginTop: 28,
    marginBottom: 24
  },

  welcomeTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#111",
    marginBottom: 8
  },

  welcomeDesc: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20
  },

  scanButton: {
    marginHorizontal: 20,
    paddingVertical: 24,
    backgroundColor: "#2E7D32",
    borderRadius: 16,
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8
  },

  scanIcon: {
    fontSize: 44,
    marginBottom: 12
  },

  scanText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold"
  },

  loadingContainer: {
    alignItems: "center",
    marginTop: 32,
    marginBottom: 32
  },

  loadingIcon: {
    fontSize: 56,
    marginBottom: 12,
    textAlign: "center"
  },

  loadingText: {
    color: "#666",
    fontSize: 16,
    fontWeight: "500",
    textAlign: "center"
  },

  featuresSection: {
    marginHorizontal: 20,
    marginTop: 32,
    marginBottom: 24
  },

  featuresSectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111",
    marginBottom: 16
  },

  featureCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 1,
    borderWidth: 1,
    borderColor: "#E8E8E8"
  },

  featureIcon: {
    fontSize: 32,
    marginRight: 14
  },

  featureContent: {
    flex: 1
  },

  featureTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111"
  },

  featureDesc: {
    fontSize: 12,
    color: "#999",
    marginTop: 2
  },

  envButton: {
    marginHorizontal: 20,
    marginBottom: 40,
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: "#E8F5E9",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#4CAF50"
  },

  envButtonIcon: {
    fontSize: 20,
    marginRight: 10
  },

  envButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2E7D32"
  }
});