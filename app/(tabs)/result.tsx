import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  Dimensions
} from "react-native";

import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import * as Speech from "expo-speech";

import { useLanguage } from "../../contexts/LanguageContext";

export default function Result() {

  const { language, t } = useLanguage();

  const params = useLocalSearchParams();

  const [data, setData] = useState<any>(null);

  const [organicRemedies, setOrganicRemedies] = useState<any>({});

  const [chemicalRemedies, setChemicalRemedies] = useState<any>({});

  const [remediesLoading, setRemediesLoading] = useState(false);

  // Translation states
  const [translatedDisease, setTranslatedDisease] = useState("");

  const [translatedSeverityText, setTranslatedSeverityText] = useState("");

  const [translatedOrganicRemedies, setTranslatedOrganicRemedies] = useState<any>({});

  const [translatedChemicalRemedies, setTranslatedChemicalRemedies] = useState<any>({});

  const [isTranslating, setIsTranslating] = useState(false);

  // Speech state
  const [activeSpeech, setActiveSpeech] = useState<string | null>(null);

  const imageUri = Array.isArray(params.image)
    ? params.image[0]
    : params.image;


  /* -----------------------
  LOAD RESULT
  ------------------------*/

  useEffect(() => {

    if (params.result) {

      try {

        const parsed = JSON.parse(
          params.result as string
        );

        console.log("API DATA:", parsed);

        setData(parsed);

      } catch (e) {

        console.log("Parse Error:", e);

        Alert.alert(
          "Error",
          "Invalid response from server"
        );
      }
    }

  }, [params.result]);


  /* -----------------------
  FETCH REMEDIES
  ------------------------*/

  useEffect(() => {
    // Clear previous remedies when disease changes
    setOrganicRemedies([]);
    setChemicalRemedies([]);

    const rawDisease = data?.prediction || "";
    const cleanedDisease = rawDisease
      .replace(/___/g, " ")
      .replace(/_/g, " ")
      .replace("Tomato ", "")
      .replace("Corn ", "")
      .trim();

    if (
      cleanedDisease &&
      cleanedDisease.toLowerCase() !== "healthy"
    ) {
      fetchRemedies(cleanedDisease);
    }
  }, [data?.prediction]);

  /* -----------------------
  HANDLE LANGUAGE CHANGE & TRANSLATION
  ------------------------*/

  useEffect(() => {
    if (!data || !data.prediction || data.prediction.toLowerCase() === "healthy") {
      return;
    }

    const rawDisease = data.prediction || "";
    const disease = rawDisease
      .replace(/___/g, " ")
      .replace(/_/g, " ")
      .replace("Tomato ", "")
      .replace("Corn ", "")
      .trim();

    if (!disease) {
      return;
    }

    const translateAll = async () => {
      setIsTranslating(true);

      // Translate disease name
      const translated = await translateText(
        disease,
        language
      );
      setTranslatedDisease(translated);

      // Translate severity text
      const getSeverity = (
        diseaseType: string
      ): number => {
        const cleanDisease =
          diseaseType.toLowerCase().trim();

        if (cleanDisease.includes("healthy")) {
          return 0;
        }

        else if (
          cleanDisease.includes("early blight")
        ) {
          return 65;
        }

        else if (
          cleanDisease.includes("late blight")
        ) {
          return 85;
        }

        else if (
          cleanDisease.includes("leaf mold")
        ) {
          return 55;
        }

        else if (
          cleanDisease.includes("rust")
        ) {
          return 70;
        }

        else if (
          cleanDisease.includes("blight")
        ) {
          return 80;
        }

        else {
          return 50;
        }
      };

      const severity = getSeverity(disease);

      const severityText =
        severity <= 33
          ? "Low Severity"
          : severity <= 66
          ? "Medium Severity"
          : "High Severity";
      const translatedSeverity = await translateText(
        severityText,
        language
      );
      setTranslatedSeverityText(translatedSeverity);

      // Translate remedies
      if (organicRemedies?.remedies) {
        const translatedOrganic =
          await translateRemedies(
            organicRemedies,
            language
          );
        setTranslatedOrganicRemedies(
          translatedOrganic
        );
      }

      if (chemicalRemedies?.remedies) {
        const translatedChemical =
          await translateRemedies(
            chemicalRemedies,
            language
          );
        setTranslatedChemicalRemedies(
          translatedChemical
        );
      }

      setIsTranslating(false);
    };

    translateAll();
  }, [language, data, organicRemedies, chemicalRemedies]);

  const fetchRemedies = async (diseaseName: string) => {
    setRemediesLoading(true);
    try {
      const apiKey = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY;
      if (!apiKey) {
        throw new Error("OpenRouter API key is not configured");
      }
      const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-3.5-turbo",
            messages: [
              {
                role: "user",
                content: `For the crop disease "${diseaseName}", provide detailed remedies in the following JSON format only, with no additional text:
{
  "organicRemedies": {
    "introduction": "Brief introduction about organic treatment",
    "remedies": [
      {
        "name": "Remedy name",
        "description": "Detailed paragraph (3-4 sentences) explaining what it is and how it works",
        "directions": "Step-by-step instructions (2-3 sentences) on how to apply or use it",
        "frequency": "How often to apply"
      }
    ]
  },
  "chemicalRemedies": {
    "introduction": "Brief introduction about chemical treatment",
    "remedies": [
      {
        "name": "Remedy name",
        "description": "Detailed paragraph (3-4 sentences) explaining what it is and how it works",
        "directions": "Step-by-step instructions (2-3 sentences) on how to apply or use it",
        "frequency": "How often to apply"
      }
    ]
  }
}
Provide practical, specific, and effective solutions for ${diseaseName}. Include at least 2-3 remedies for each type.`,
              },
            ],
            temperature: 0.7,
          }),
        }
      );

      if (!response.ok) {
        console.error(
          "API Error:",
          response.status,
          response.statusText
        );
        setOrganicRemedies([]);
        setChemicalRemedies([]);
        setRemediesLoading(false);
        return;
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || "";

      console.log(
        "Remedies for",
        diseaseName,
        ":",
        content
      );

      // Parse JSON response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const remediesData = JSON.parse(
          jsonMatch[0]
        );
        setOrganicRemedies(
          remediesData.organicRemedies || {}
        );
        setChemicalRemedies(
          remediesData.chemicalRemedies || {}
        );
      } else {
        console.error(
          "Could not parse remedies response"
        );
        setOrganicRemedies({});
        setChemicalRemedies({});
      }
    } catch (error) {
      console.error("Error fetching remedies:", error);
      setOrganicRemedies({});
      setChemicalRemedies({});
    } finally {
      setRemediesLoading(false);
    }
  };

  /* -----------------------
  TRANSLATE TEXT FUNCTIONS
  ------------------------*/

  const getLanguageCode = (lang: string): string => {
    const codes: { [key: string]: string } = {
      en: "en",
      hi: "hi",
      mr: "mr",
      kn: "kn",
    };
    return codes[lang] || "en";
  };

  const translateText = async (
    text: string,
    targetLang: string
  ): Promise<string> => {
    if (targetLang === "en" || !text) return text;

    try {
      const targetCode = getLanguageCode(targetLang);
      const response = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${targetCode}`
      );
      const data = await response.json();
      return (
        data.responseData?.translatedText || text
      );
    } catch (error) {
      console.error("Translation error:", error);
      return text;
    }
  };

  const translateRemedies = async (
    remedies: any,
    targetLang: string
  ): Promise<any> => {
    if (targetLang === "en" || !remedies?.remedies) {
      return remedies;
    }

    try {
      const translated = { ...remedies };

      if (remedies.introduction) {
        translated.introduction = await translateText(
          remedies.introduction,
          targetLang
        );
      }

      if (remedies.remedies && Array.isArray(remedies.remedies)) {
        translated.remedies = await Promise.all(
          remedies.remedies.map(
            async (remedy: any) => ({
              name: await translateText(
                remedy.name,
                targetLang
              ),
              description: await translateText(
                remedy.description,
                targetLang
              ),
              directions: await translateText(
                remedy.directions,
                targetLang
              ),
              frequency: await translateText(
                remedy.frequency,
                targetLang
              ),
            })
          )
        );
      }

      return translated;
    } catch (error) {
      console.error(
        "Error translating remedies:",
        error
      );
      return remedies;
    }
  };

  if (!data) {

    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>
          {t("loading")}
        </Text>
      </View>
    );
  }


  /* -----------------------
  CLEAN DISEASE NAME
  ------------------------*/

  const rawDisease = data?.prediction || "";

  const disease = rawDisease
    .replace(/___/g, " ")
    .replace(/_/g, " ")
    .replace("Tomato ", "")
    .replace("Corn ", "")
    .trim();


  /* -----------------------
  DETECT CROP
  ------------------------*/

  const crop = data?.crop || (
    rawDisease.toLowerCase().includes("tomato")
      ? "tomato"
      : rawDisease.toLowerCase().includes("corn")
      ? "corn"
      : "unknown"
  );

  const cropDisplayName = crop;


  /* -----------------------
  CONFIDENCE
  ------------------------*/

  const confidence =
    data?.confidence
      ? (data.confidence * 100).toFixed(2)
      : "0";


  /* -----------------------
  MODEL USED
  ------------------------*/

  const modelUsed =
    data?.model_used || "AI Model";


  /* -----------------------
  DYNAMIC SEVERITY
  ------------------------*/

  const getSeverity = (
    diseaseType: string
  ): number => {

    const cleanDisease =
      diseaseType.toLowerCase().trim();

    if (cleanDisease.includes("healthy")) {
      return 0;
    }

    else if (
      cleanDisease.includes("early blight")
    ) {
      return 65;
    }

    else if (
      cleanDisease.includes("late blight")
    ) {
      return 85;
    }

    else if (
      cleanDisease.includes("leaf mold")
    ) {
      return 55;
    }

    else if (
      cleanDisease.includes("rust")
    ) {
      return 70;
    }

    else if (
      cleanDisease.includes("blight")
    ) {
      return 80;
    }

    else {
      return 50;
    }
  };

  const severity = getSeverity(disease);


  /* -----------------------
  SEVERITY COLOR
  ------------------------*/

  const getSeverityColor = (
    severityLevel: number
  ): string => {
    if (severityLevel <= 33) {
      return "#4CAF50"; // Green
    } else if (severityLevel <= 66) {
      return "#FF9800"; // Orange
    } else {
      return "#F44336"; // Red
    }
  };

  const severityColor = getSeverityColor(severity);


  /* -----------------------
  SPEAK
  ------------------------*/

  const getSpeechLanguage = () => {

    if (language === "hi")
      return "hi-IN";

    if (language === "mr")
      return "mr-IN";

    if (language === "kn")
      return "kn-IN";

    return "en-US";
  };


  const speakDisease = () => {
    if (activeSpeech === "disease") {
      Speech.stop();
      setActiveSpeech(null);
      return;
    }

    setActiveSpeech("disease");
    const textToSpeak = translatedDisease || disease;
    Speech.speak(textToSpeak, {
      language: getSpeechLanguage(),
      onDone: () => setActiveSpeech(null),
    });
  };

  const speakSeverity = () => {
    if (activeSpeech === "severity") {
      Speech.stop();
      setActiveSpeech(null);
      return;
    }

    setActiveSpeech("severity");
    const textToSpeak = `${t("Disease Severity")}: ${translatedSeverityText}. ${t("Severity Level")}: ${severity} percent`;
    Speech.speak(textToSpeak, {
      language: getSpeechLanguage(),
      onDone: () => setActiveSpeech(null),
    });
  };

  const speakOrganicRemedies = () => {
    if (activeSpeech === "organic") {
      Speech.stop();
      setActiveSpeech(null);
      return;
    }

    setActiveSpeech("organic");
    const remedies = translatedOrganicRemedies?.remedies || organicRemedies?.remedies;
    if (!remedies || remedies.length === 0) {
      Speech.speak("No organic remedies available", {
        language: getSpeechLanguage(),
        onDone: () => setActiveSpeech(null),
      });
      return;
    }

    let text = `Organic Remedies. `;
    remedies.forEach(
      (remedy: any, index: number) => {
        text += `${index + 1}. ${remedy.name}. How it works: ${remedy.description}. Directions: ${remedy.directions}. Frequency: ${remedy.frequency}. `;
      }
    );

    Speech.speak(text, {
      language: getSpeechLanguage(),
      onDone: () => setActiveSpeech(null),
    });
  };

  const speakChemicalRemedies = () => {
    if (activeSpeech === "chemical") {
      Speech.stop();
      setActiveSpeech(null);
      return;
    }

    setActiveSpeech("chemical");
    const remedies = translatedChemicalRemedies?.remedies || chemicalRemedies?.remedies;
    if (!remedies || remedies.length === 0) {
      Speech.speak("No chemical remedies available", {
        language: getSpeechLanguage(),
        onDone: () => setActiveSpeech(null),
      });
      return;
    }

    let text = `Chemical Remedies. `;
    remedies.forEach(
      (remedy: any, index: number) => {
        text += `${index + 1}. ${remedy.name}. How it works: ${remedy.description}. Directions: ${remedy.directions}. Frequency: ${remedy.frequency}. `;
      }
    );

    Speech.speak(text, {
      language: getSpeechLanguage(),
      onDone: () => setActiveSpeech(null),
    });
  };

  const speakResult = () => {
    if (activeSpeech === "result") {
      Speech.stop();
      setActiveSpeech(null);
      return;
    }

    setActiveSpeech("result");
    const speechText = `
      Crop is ${cropDisplayName}.
      Disease detected is ${translatedDisease || disease}.
      Confidence is ${confidence} percent.
    `;

    Speech.speak(speechText, {
      language: getSpeechLanguage(),
      onDone: () => setActiveSpeech(null),
    });
  };


  /* -----------------------
  UI
  ------------------------*/

  return (

    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >

      {/* -----------------------
      UPLOADED IMAGE
      ------------------------ */}

      <View style={styles.imageCard}>

        <Text style={styles.sectionTitle}>
          Uploaded Leaf Image
        </Text>

        {imageUri ? (

          <Image
            source={{ uri: imageUri }}
            style={styles.uploadedImage}
            resizeMode="cover"
          />

        ) : (

          <Text>No Image Found</Text>

        )}

      </View>


      {/* -----------------------
      RESULT CARD
      ------------------------ */}

      <View style={styles.resultCard}>

        <View style={styles.cardHeaderWithButton}>
          <Text style={styles.resultTitle}>
            Prediction Result
          </Text>
          <TouchableOpacity
            style={[styles.smallSpeakButton, activeSpeech === "disease" && styles.smallSpeakButtonActive]}
            onPress={speakDisease}
          >
            <Text style={styles.smallSpeakButtonText}>
              {activeSpeech === "disease" ? "⏸" : "🔊"}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.resultLabel}>
          Disease
        </Text>

        <Text style={styles.resultValue}>
          {translatedDisease || disease}
        </Text>

      </View>


      {/* -----------------------
      REMEDIES
      ------------------------ */}

      {!disease.toLowerCase().includes("healthy") && (
      <View style={styles.resultCard}>

        <Text style={styles.resultTitle}>
          Remedies
        </Text>

        {remediesLoading || isTranslating ? (
          <Text style={styles.remedyPlaceholder}>
            {remediesLoading
              ? "Loading detailed remedies..."
              : "Translating remedies..."}
          </Text>
        ) : (
          <>
            {/* Organic Remedies */}
            {(translatedOrganicRemedies?.remedies ||
              organicRemedies?.remedies) &&
            (translatedOrganicRemedies?.remedies ||
              organicRemedies?.remedies
            ).length > 0 ? (
              <View style={styles.remedyTypeSection}>
                <View
                  style={
                    styles.remedyTypeTitleContainer
                  }
                >
                  <Text
                    style={styles.remedyTypeTitle}
                  >
                    🌿 Organic Remedies
                  </Text>
                  <TouchableOpacity
                    style={[styles.smallSpeakButton, activeSpeech === "organic" && styles.smallSpeakButtonActive]}
                    onPress={speakOrganicRemedies}
                  >
                    <Text
                      style={
                        styles.smallSpeakButtonText
                      }
                    >
                      {activeSpeech === "organic" ? "⏸" : "🔊"}
                    </Text>
                  </TouchableOpacity>
                </View>
                {(
                  translatedOrganicRemedies
                    ?.introduction ||
                  organicRemedies?.introduction
                ) && (
                  <Text
                    style={
                      styles.remedyIntroduction
                    }
                  >
                    {translatedOrganicRemedies?.introduction ||
                      organicRemedies?.introduction}
                  </Text>
                )}
                {(
                  translatedOrganicRemedies?.remedies ||
                  organicRemedies?.remedies
                ).map(
                  (remedy: any, index: number) => (
                    <View
                      key={index}
                      style={
                        styles.remedyDetailBox
                      }
                    >
                      <Text
                        style={
                          styles.remedyDetailName
                        }
                      >
                        {index + 1}. {remedy.name}
                      </Text>
                      <Text
                        style={
                          styles.remedyDetailLabel
                        }
                      >
                        How it works:
                      </Text>
                      <Text
                        style={
                          styles.remedyDetailText
                        }
                      >
                        {remedy.description}
                      </Text>
                      <Text
                        style={
                          styles.remedyDetailLabel
                        }
                      >
                        Directions:
                      </Text>
                      <Text
                        style={
                          styles.remedyDetailText
                        }
                      >
                        {remedy.directions}
                      </Text>
                      <Text
                        style={
                          styles.remedyDetailLabel
                        }
                      >
                        Frequency:
                      </Text>
                      <Text
                        style={
                          styles.remedyDetailText
                        }
                      >
                        {remedy.frequency}
                      </Text>
                    </View>
                  )
                )}
              </View>
            ) : null}

            {/* Chemical Remedies */}
            {(translatedChemicalRemedies?.remedies ||
              chemicalRemedies?.remedies) &&
            (translatedChemicalRemedies?.remedies ||
              chemicalRemedies?.remedies
            ).length > 0 ? (
              <View style={styles.remedyTypeSection}>
                <View
                  style={
                    styles.remedyTypeTitleContainer
                  }
                >
                  <Text
                    style={styles.remedyTypeTitle}
                  >
                    🧪 Chemical Remedies
                  </Text>
                  <TouchableOpacity
                    style={[styles.smallSpeakButton, activeSpeech === "chemical" && styles.smallSpeakButtonActive]}
                    onPress={speakChemicalRemedies}
                  >
                    <Text
                      style={
                        styles.smallSpeakButtonText
                      }
                    >
                      {activeSpeech === "chemical" ? "⏸" : "🔊"}
                    </Text>
                  </TouchableOpacity>
                </View>
                {(
                  translatedChemicalRemedies
                    ?.introduction ||
                  chemicalRemedies?.introduction
                ) && (
                  <Text
                    style={
                      styles.remedyIntroduction
                    }
                  >
                    {translatedChemicalRemedies?.introduction ||
                      chemicalRemedies?.introduction}
                  </Text>
                )}
                {(
                  translatedChemicalRemedies?.remedies ||
                  chemicalRemedies?.remedies
                ).map(
                  (remedy: any, index: number) => (
                    <View
                      key={index}
                      style={
                        styles.remedyDetailBox
                      }
                    >
                      <Text
                        style={
                          styles.remedyDetailName
                        }
                      >
                        {index + 1}. {remedy.name}
                      </Text>
                      <Text
                        style={
                          styles.remedyDetailLabel
                        }
                      >
                        How it works:
                      </Text>
                      <Text
                        style={
                          styles.remedyDetailText
                        }
                      >
                        {remedy.description}
                      </Text>
                      <Text
                        style={
                          styles.remedyDetailLabel
                        }
                      >
                        Directions:
                      </Text>
                      <Text
                        style={
                          styles.remedyDetailText
                        }
                      >
                        {remedy.directions}
                      </Text>
                      <Text
                        style={
                          styles.remedyDetailLabel
                        }
                      >
                        Frequency:
                      </Text>
                      <Text
                        style={
                          styles.remedyDetailText
                        }
                      >
                        {remedy.frequency}
                      </Text>
                    </View>
                  )
                )}
              </View>
            ) : null}

            {!(
              translatedOrganicRemedies?.remedies ||
              organicRemedies?.remedies
            ) && !(
              translatedChemicalRemedies?.remedies ||
              chemicalRemedies?.remedies
            ) ? (
              <Text style={styles.remedyPlaceholder}>
                No remedies available
              </Text>
            ) : null}
          </>
        )}

      </View>
      )}


      {/* -----------------------
      DISEASE SEVERITY - BOTTOM SECTION
      ------------------------ */}

      {!disease.toLowerCase().includes("healthy") && (
      <View style={styles.severityBottomSection}>
        <View style={styles.severityBottomHeader}>
          <Text style={styles.severityBottomLabel}>
            Disease Severity
          </Text>
          <TouchableOpacity
            style={[styles.smallSpeakButton, activeSpeech === "severity" && styles.smallSpeakButtonActive]}
            onPress={speakSeverity}
          >
            <Text style={styles.smallSpeakButtonText}>
              {activeSpeech === "severity" ? "⏸" : "🔊"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.severityBottomContent}>
          <View style={styles.progressBarContainer}>
            <View
              style={[
                styles.progressBar,
                {
                  width: `${severity}%`,
                  backgroundColor: severityColor,
                },
              ]}
            />
          </View>
          <Text style={[
            styles.severityBottomPercentage,
            { color: severityColor }
          ]}>
            {severity}% · {translatedSeverityText ||
              (severity <= 33
                ? "Low"
                : severity <= 66
                ? "Medium"
                : "High")}
          </Text>
        </View>
      </View>
      )}


      {/* -----------------------
      SPEAK BUTTON
      ------------------------ */}

      <TouchableOpacity
        style={[styles.speakButton, activeSpeech === "result" && styles.speakButtonActive]}
        onPress={speakResult}
      >

        <Text style={styles.speakButtonText}>
          {activeSpeech === "result" ? "⏸ Stop" : "🔊 Speak Result"}
        </Text>

      </TouchableOpacity>

    </ScrollView>
  );
}


/* -----------------------
STYLES
------------------------*/

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    fontSize: 18,
    fontWeight: "600",
  },

  imageCard: {
    backgroundColor: "#fff",
    margin: 15,
    borderRadius: 20,
    padding: 15,
    elevation: 4,
  },

  uploadedImage: {
    width: "100%",
    height: 250,
    borderRadius: 15,
    marginTop: 10,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#2E7D32",
  },

  resultCard: {
    backgroundColor: "#fff",
    marginHorizontal: 15,
    borderRadius: 20,
    padding: 20,
    elevation: 4,
    marginBottom: 20,
  },

  resultTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#2E7D32",
    marginBottom: 15,
  },

  resultLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#555",
    marginTop: 10,
  },

  resultValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111",
    marginTop: 5,
  },

  severityPercentage: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#111",
    marginTop: 10,
  },

  progressBarContainer: {
    backgroundColor: "#E0E0E0",
    borderRadius: 10,
    height: 20,
    marginVertical: 15,
    overflow: "hidden",
  },

  progressBar: {
    height: 20,
    borderRadius: 10,
  },

  severityLabel: {
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 8,
  },

  remedySubBox: {
    backgroundColor: "#F5F5F5",
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#2E7D32",
  },

  remedySubTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2E7D32",
    marginBottom: 8,
  },

  remedyPlaceholder: {
    fontSize: 14,
    color: "#999",
    fontStyle: "italic",
  },

  remedyItem: {
    fontSize: 14,
    color: "#333",
    marginBottom: 6,
    lineHeight: 20,
  },

  remedyTypeSection: {
    marginTop: 15,
    marginBottom: 15,
  },

  remedyTypeTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2E7D32",
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: "#E8F5E9",
  },

  remedyIntroduction: {
    fontSize: 13,
    color: "#666",
    marginBottom: 12,
    fontStyle: "italic",
    lineHeight: 18,
  },

  remedyDetailBox: {
    backgroundColor: "#F9FBF8",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#4CAF50",
  },

  remedyDetailName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1B5E20",
    marginBottom: 10,
  },

  remedyDetailLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#2E7D32",
    marginTop: 8,
    marginBottom: 4,
  },

  remedyDetailText: {
    fontSize: 13,
    color: "#333",
    lineHeight: 20,
    marginBottom: 4,
  },

  cardHeaderWithButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  remedyTypeTitleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },

  smallSpeakButton: {
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#4CAF50",
  },

  smallSpeakButtonActive: {
    backgroundColor: "#FF6B6B",
    borderColor: "#C92A2A",
  },

  smallSpeakButtonText: {
    fontSize: 16,
  },

  severityBottomSection: {
    backgroundColor: "#F9FBF8",
    marginHorizontal: 15,
    marginBottom: 20,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: "#4CAF50",
  },

  severityBottomHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  severityBottomLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#666",
  },

  severityBottomContent: {
    alignItems: "stretch",
  },

  severityBottomPercentage: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8,
    textAlign: "center",
  },

  speakButton: {
    backgroundColor: "#2E7D32",
    marginHorizontal: 15,
    marginBottom: 30,
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
  },

  speakButtonActive: {
    backgroundColor: "#FF6B6B",
  },

  speakButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

});