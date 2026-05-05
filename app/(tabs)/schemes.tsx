import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Image
} from "react-native";
import { useLanguage } from '@/contexts/LanguageContext';

export default function Schemes() {

  const { language, t } = useLanguage();

  const schemes = [
    {
      title: {
        en: "PM Kisan Samman Nidhi",
        hi: "पीएम किसान सम्मान निधि",
        mr: "PM किसान सन्मान निधी",
        kn: "PM ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ"
      },
      description: {
        en: "Direct income support of ₹6,000 per year to farmers",
        hi: "किसानों को सालाना ₹6,000 की सीधी आय सहायता",
        mr: "शेतकऱ्यांना वर्षाला ₹6,000 थेट उत्पन्न सहाय्य",
        kn: "ರೈತರಿಗೆ ವರ್ಷಕ್ಕೆ ₹6,000 ನೇರ ಆದಾಯ ಬೆಂಬಲ"
      },
      image: "https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?w=400",
      benefits: {
        en: ["₹6,000/year in 3 installments", "No upper income limit", "Direct bank transfer"],
        hi: ["₹6,000/साल 3 किस्तों में", "कोई ऊपरी आय सीमा नहीं", "सीधा बैंक ट्रांसफर"],
        mr: ["₹6,000/वर्ष 3 हप्त्यांमध्ये", "कोणतीही वरची उत्पन्न मर्यादा नाही", "थेट बँक ट्रान्सफर"],
        kn: ["₹6,000/ವರ್ಷ 3 ಕಂತುಗಳಲ್ಲಿ", "ಯಾವುದೇ ಮೇಲಿನ ಆದಾಯ ಮಿತಿ ಇಲ್ಲ", "ನೇರ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ"]
      },
      eligibility: {
        en: "All landholding farmers",
        hi: "सभी भूमिधारक किसान",
        mr: "सर्व जमीनधारक शेतकरी",
        kn: "ಎಲ್ಲಾ ಭೂಮಿಯ ಮಾಲೀಕ ರೈತರು"
      },
      link: "https://pmkisan.gov.in/"
    },
    {
      title: {
        en: "Pradhan Mantri Fasal Bima Yojana",
        hi: "प्रधान मंत्री फसल बीमा योजना",
        mr: "प्रधान मंत्री पिक विमा योजना",
        kn: "ಪ್ರಧಾನ ಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆ"
      },
      description: {
        en: "Comprehensive crop insurance against natural calamities",
        hi: "प्राकृतिक आपदाओं के खिलाफ व्यापक फसल बीमा",
        mr: "नैसर्गिक आपत्तींविरुद्ध सर्वसमावेशक पिक विमा",
        kn: "ಪ್ರಾಕೃತಿಕ ಆಪತ್ತುಗಳ ವಿರುದ್ಧ ಸಮಗ್ರ ಫಸಲ್ ವಿಮಾ"
      },
      image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=400",
      benefits: {
        en: ["Low premium rates", "Covers all crops", "Quick claim settlement"],
        hi: ["कम प्रीमियम दरें", "सभी फसलों को कवर", "तेज़ दावा निपटान"],
        mr: ["कमी प्रीमियम दर", "सर्व पिकांना कव्हर", "जलद दावा निपटारा"],
        kn: ["ಕಡಿಮೆ ಪ್ರೀಮಿಯಮ್ ದರಗಳು", "ಎಲ್ಲಾ ಬೆಳೆಗಳನ್ನು ಕವರ್", "ತ್ವರಿತ ಹಕ್ಕು ನಿರ್ಧಾರ"]
      },
      eligibility: {
        en: "All farmers growing notified crops",
        hi: "सभी अधिसूचित फसल उगाने वाले किसान",
        mr: "सर्व अधिसूचित पिके पिकवणारे शेतकरी",
        kn: "ಎಲ್ಲಾ ಅಧಿಸೂಚಿತ ಬೆಳೆಗಳನ್ನು ಬೆಳೆಸುವ ರೈತರು"
      },
      link: "https://pmfby.gov.in/"
    },
    {
      title: {
        en: "Soil Health Card Scheme",
        hi: "मिट्टी स्वास्थ्य कार्ड योजना",
        mr: "माती आरोग्य कार्ड योजना",
        kn: "ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಯೋಜನೆ"
      },
      description: {
        en: "Free soil testing and personalized fertilizer recommendations",
        hi: "मुफ्त मिट्टी परीक्षण और व्यक्तिगत उर्वरक सिफारिशें",
        mr: "विनामूल्य माती चाचणी आणि वैयक्तिक खत शिफारसी",
        kn: "ಉಚಿತ ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮತ್ತು ವೈಯಕ್ತಿಕ ಫಲೀಕರಣ ಶಿಫಾರಸುಗಳು"
      },
      image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400",
      benefits: {
        en: ["Free soil testing", "Custom fertilizer recommendations", "Improved crop yield"],
        hi: ["मुफ्त मिट्टी परीक्षण", "कस्टम उर्वरक सिफारिशें", "बेहतर फसल उत्पादन"],
        mr: ["विनामूल्य माती चाचणी", "कस्टम खत शिफारसी", "सुधारित पिक उत्पादन"],
        kn: ["ಉಚಿತ ಮಣ್ಣು ಪರೀಕ್ಷೆ", "ಕಸ್ಟಮ್ ಫಲೀಕರಣ ಶಿಫಾರಸುಗಳು", "ಸುಧಾರಿತ ಬೆಳೆ ಉತ್ಪಾದನೆ"]
      },
      eligibility: {
        en: "All farmers with land holdings",
        hi: "भूमि अधिकार वाले सभी किसान",
        mr: "जमीन मालकी असलेले सर्व शेतकरी",
        kn: "ಭೂಮಿ ಹಿಡಿತವುಳ್ಳ ಎಲ್ಲಾ ರೈತರು"
      },
      link: "https://soilhealth.dac.gov.in/"
    },
    {
      title: {
        en: "National Agriculture Market (eNAM)",
        hi: "राष्ट्रीय कृषि बाजार (ई-नाम)",
        mr: "राष्ट्रीय कृषी बाजार (ई-नाम)",
        kn: "ರಾಷ್ಟ್ರೀಯ ಕೃಷಿ ಮಾರುಕಟ್ಟೆ (ಇ-ನಾಮ್)"
      },
      description: {
        en: "Online trading platform for agricultural commodities",
        hi: "कृषि वस्तुओं के लिए ऑनलाइन व्यापार मंच",
        mr: "कृषी वस्तूंसाठी ऑनलाइन व्यापार व्यासपीठ",
        kn: "ಕೃಷಿ ಸರಕುಗಳಿಗೆ ಆನ್‌ಲೈನ್ ವ್ಯಾಪಾರ ವೇದಿಕೆ"
      },
      image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400",
      benefits: {
        en: ["Better price discovery", "Reduced intermediaries", "Transparent trading"],
        hi: ["बेहतर मूल्य खोज", "घटाए गए मध्यस्थ", "पारदर्शी व्यापार"],
        mr: ["बेहतर किंमत शोध", "कमी झालेले दलाल", "पारदर्शक व्यापार"],
        kn: ["ಉತ್ತಮ ಬೆಲೆ ಕಂಡುಹಿಡಿಯುವಿಕೆ", "ಕಡಿಮೆ ಮಧ್ಯವರ್ತಿಗಳು", "ಪಾರದರ್ಶಕ ವ್ಯಾಪಾರ"]
      },
      eligibility: {
        en: "All farmers and traders",
        hi: "सभी किसान और व्यापारी",
        mr: "सर्व शेतकरी आणि व्यापारी",
        kn: "ಎಲ್ಲಾ ರೈತರು ಮತ್ತು ವ್ಯಾಪಾರಿಗಳು"
      },
      link: "https://www.enam.gov.in/"
    },
    {
      title: {
        en: "Kisan Credit Card Scheme",
        hi: "किसान क्रेडिट कार्ड योजना",
        mr: "किसान क्रेडिट कार्ड योजना",
        kn: "ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ ಯೋಜನೆ"
      },
      description: {
        en: "Easy credit access for agricultural and allied activities",
        hi: "कृषि और संबद्ध गतिविधियों के लिए आसान क्रेडिट पहुंच",
        mr: "कृषी आणि संबंधित क्रियाकलापांसाठी सोपी क्रेडिट प्रवेश",
        kn: "ಕೃಷಿ ಮತ್ತು ಸಂಬಂಧಿತ ಚಟುವಟಿಕೆಗಳಿಗೆ ಸುಲಭ ಕ್ರೆಡಿಟ್ ಪ್ರವೇಶ"
      },
      image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400",
      benefits: {
        en: ["Flexible credit limits", "Low interest rates", "Quick loan processing"],
        hi: ["लचीली क्रेडिट सीमाएं", "कम ब्याज दरें", "तेज़ ऋण प्रसंस्करण"],
        mr: ["लवचिक क्रेडिट मर्यादा", "कमी व्याज दर", "जलद कर्ज प्रक्रिया"],
        kn: ["ಲಚೀಲಿ ಕ್ರೆಡಿಟ್ ಮಿತಿಗಳು", "ಕಡಿಮೆ ಬಡ್ಡಿ ದರಗಳು", "ತ್ವರಿತ ಸಾಲ ನಿರ್ವಹಣೆ"]
      },
      eligibility: {
        en: "Farmers with good credit history",
        hi: "अच्छा क्रेडिट इतिहास वाले किसान",
        mr: "चांगला क्रेडिट इतिहास असलेले शेतकरी",
        kn: "ಉತ್ತಮ ಕ್ರೆಡಿಟ್ ಇತಿಹಾಸವುಳ್ಳ ರೈತರು"
      },
      link: "https://www.pnbindia.in/Kisan-Credit-Card.html"
    }
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('schemes')}</Text>
      </View>

      <ScrollView style={styles.scrollView}>
        {schemes.map((scheme, index) => (
          <TouchableOpacity
            key={index}
            style={styles.schemeCard}
            onPress={() => Linking.openURL(scheme.link)}
          >
            <Image
              source={{ uri: scheme.image }}
              style={styles.schemeImage}
              resizeMode="cover"
            />

            <View style={styles.schemeContent}>
              <Text style={styles.schemeTitle}>
                {scheme.title[language as keyof typeof scheme.title]}
              </Text>

              <Text style={styles.schemeDesc}>
                {scheme.description[language as keyof typeof scheme.description]}
              </Text>

              <View style={styles.schemeDetails}>
                <Text style={styles.detailLabel}>Benefits:</Text>
                {scheme.benefits[language as keyof typeof scheme.benefits].map((benefit, idx) => (
                  <Text key={idx} style={styles.benefitItem}>• {benefit}</Text>
                ))}

                <Text style={styles.detailLabel}>Eligibility:</Text>
                <Text style={styles.eligibilityText}>
                  {scheme.eligibility[language as keyof typeof scheme.eligibility]}
                </Text>
              </View>

              <View style={styles.linkContainer}>
                <Text style={styles.linkText}>Tap to learn more →</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5"
  },
  header: {
    backgroundColor: "#2E7D32",
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  title: {
    fontSize: 24,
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
    backgroundColor: "#4CAF50"
  },
  langText: {
    fontWeight: "bold",
    color: "#fff"
  },
  scrollView: {
    flex: 1,
    padding: 20
  },
  schemeCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    marginBottom: 20,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    overflow: "hidden"
  },
  schemeImage: {
    width: "100%",
    height: 150,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16
  },
  schemeContent: {
    padding: 16
  },
  schemeTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#2E7D32",
    marginBottom: 8
  },
  schemeDesc: {
    fontSize: 15,
    color: "#555",
    marginBottom: 12,
    lineHeight: 22
  },
  schemeDetails: {
    marginBottom: 12
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2E7D32",
    marginTop: 8,
    marginBottom: 4
  },
  benefitItem: {
    fontSize: 14,
    color: "#666",
    marginLeft: 8,
    marginBottom: 2,
    lineHeight: 20
  },
  eligibilityText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 8,
    fontStyle: "italic"
  },
  linkContainer: {
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 12,
    marginTop: 12
  },
  linkText: {
    fontSize: 15,
    color: "#2E7D32",
    fontWeight: "600",
    textAlign: "center"
  }
});