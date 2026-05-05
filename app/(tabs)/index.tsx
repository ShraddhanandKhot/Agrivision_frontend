
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  ActivityIndicator,
  Alert,
  Animated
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

  /* ------------------------------
  UI
  --------------------------------*/

  return (

    <ImageBackground
      source={{
        uri: "https://images.unsplash.com/photo-1500382017468-9049fed747ef"
      }}
      style={styles.background}
    >

      <View style={styles.overlay}>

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
        <View style={styles.weatherBox}>
          {weather ? (
            <>
              <Text style={styles.weatherTemp}>
                🌡️ {weather.temp}°C
              </Text>
              <Text style={styles.weatherText}>
                {weather.condition}
              </Text>
            </>
          ) : (
            <Text style={{ color: "#fff" }}>Loading weather...</Text>
          )}
        </View>

        {/* SCAN BUTTON */}
        <View style={styles.centerContainer}>
          <TouchableOpacity
            style={styles.scanButton}
            onPress={pickImage}
          >
            <View style={styles.scanButtonInner}>
              <Text style={styles.scanIcon}>📷</Text>
              <Text style={styles.scanText}>{t('scan')}</Text>
            </View>
          </TouchableOpacity>

          {loading && (
            <View style={styles.loadingContainer}>
              <Animated.Text style={[styles.loadingIcon, { opacity: fadeAnim }]}>
                {loadingIcons[currentIconIndex]}
              </Animated.Text>
              <Text style={styles.loadingText}>Analyzing your crop...</Text>
            </View>
          )}
        </View>

      </View>

    </ImageBackground>
  );
}

/* ------------------------------
STYLES
--------------------------------*/

const styles = StyleSheet.create({

  background: {
    flex: 1
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    paddingTop: 50
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20
  },

  appName: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#fff"
  },

  languageRow: {
    flexDirection: "row"
  },

  langButton: {
    marginLeft: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: "#ffffff55"
  },

  langActive: {
    backgroundColor: "#2E7D32"
  },

  langText: {
    fontWeight: "bold",
    color: "#fff"
  },

  weatherBox: {
    marginTop: 10,
    marginHorizontal: 20,
    backgroundColor: "#ffffff33",
    padding: 10,
    borderRadius: 12,
    alignSelf: "flex-start"
  },

  weatherTemp: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold"
  },

  weatherText: {
    color: "#fff",
    fontSize: 14
  },

  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center"
  },

  scanButton: {
    backgroundColor: "transparent",
    borderRadius: 50, // More rounded
    paddingVertical: 25,
    paddingHorizontal: 35,
    elevation: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    borderWidth: 3,
    borderColor: "#4CAF50"
  },

  scanButtonInner: {
    alignItems: "center",
    justifyContent: "center"
  },

  scanIcon: {
    fontSize: 48,
    marginBottom: 8
  },

  scanText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center"
  },

  loadingContainer: {
    alignItems: "center",
    marginTop: 20
  },

  loadingIcon: {
    fontSize: 60,
    marginBottom: 10,
    textAlign: "center"
  },

  loadingText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
    textAlign: "center"
  }

});

