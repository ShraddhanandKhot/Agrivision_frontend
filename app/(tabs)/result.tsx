import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Alert } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import * as Speech from "expo-speech";

export default function Result() {

const params = useLocalSearchParams();
const [data,setData] = useState<any>(null);

const imageUri = Array.isArray(params.image) ? params.image[0] : params.image;

/* -----------------------
LOAD RESULT
------------------------*/
useEffect(()=>{

if(params.result){
try{
const parsed = JSON.parse(params.result as string);
console.log("API DATA:", parsed);
setData(parsed);
}catch(e){
console.log("Parse Error:", e);
Alert.alert("Error", "Invalid response from server");
}
}

},[params.result]);

/* -----------------------
LOADING
------------------------*/
if(!data){
return (
<View style={styles.center}>
<Text>Loading...</Text>
</View>
);
}

/* -----------------------
CLEAN DISEASE NAME
------------------------*/
const rawDisease = data?.prediction || "";

/*const disease = rawDisease
  .replace(/_/g, " ")
  .replace("Tomato ", "")
  .replace("Corn ", "")
  .replace(/\s+/g, " ")
  .trim()
  .replace(/\b\w/g, (c:any) => c.toUpperCase());

  const rawDisease = data?.prediction || ""; */

const disease = rawDisease
  .replace(/___/g, " ")
  .replace(/_/g, " ")
  .replace("Tomato ", "")
  .replace("Corn ", "")
  .toLowerCase()
  .trim();

/* -----------------------
DETECT CROP
------------------------*/
const crop = data?.crop || (
  rawDisease.toLowerCase().includes("tomato") ? "Tomato" :
  rawDisease.toLowerCase().includes("corn") ? "Corn" :
  "Unknown"
);

const confidence = data?.confidence !== undefined
  ? (parseFloat(data.confidence) * 100).toFixed(2)
  : "0.00";

/* -----------------------
REMEDIES DATABASE
------------------------*/



let selectedRemedy = {
  organic: ["No remedy data available"],
  chemical: ["No remedy data available"]
};

if (disease.includes("early blight")) {
  selectedRemedy = {
    organic: [
      "Remove and destroy all infected leaves immediately to prevent spread.",
"Apply neem oil spray every 5–7 days during infection period.",
"Use compost tea spray to boost plant immunity naturally.",
"Ensure proper spacing between plants for good air circulation.",
"Avoid watering leaves directly; use drip irrigation if possible."
    ],
    chemical: [
      "Spray Mancozeb (2g per liter of water) every 7 days.",
"Use Chlorothalonil fungicide as preventive spray.",
"Apply Copper-based fungicides during early stages.",
"Rotate fungicides to avoid resistance buildup."
    ]
  };
}

else if (disease.includes("late blight")) {
  selectedRemedy = {
    organic: [
      "Remove infected plants completely and destroy them.",
"Avoid excess moisture and improve drainage.",
"Use garlic extract spray as natural antifungal.",
"Apply compost tea regularly to strengthen plants."
    ],
    chemical: [
"Apply Metalaxyl + Mancozeb combination spray.",
"Use systemic fungicides like Ridomil Gold.",
"Repeat spray every 5–7 days during outbreak."
    ]
  };
}

else if (disease.includes("leaf mold")) {
  selectedRemedy = {
    organic: [
    "Improve ventilation and reduce humidity around plants.",
"Prune lower leaves to reduce moisture buildup.",
"Apply neem oil spray weekly.",
"Use baking soda spray (1 tsp per liter water)."
    ],
    chemical: [
      "Spray Chlorothalonil or Mancozeb fungicide.",
"Use Copper fungicide for prevention.",
"Repeat application every 7 days."
    ]
  };
}

else if (disease.includes("septora leaf spot")) {
  selectedRemedy = {
    organic: [
     "Remove infected lower leaves first.",
"Use neem oil spray regularly.",
"Mulch soil to prevent splash infection.",
"Maintain proper plant spacing."
    ],
    chemical: [
     "Apply Mancozeb fungicide every 7–10 days.",
"Use Chlorothalonil spray.",
"Apply Copper fungicide for control."
    ]
  };
}

else if (disease.includes("bacterial")) {
  selectedRemedy = {
    organic: [
      "Remove and destroy infected leaves.",
"Use compost tea spray for natural resistance.",
"Avoid overhead watering.",
"Use disease-free seeds."
    ],
    chemical: [
     "Apply Copper bactericide spray.",
"Use Streptomycin-based spray if severe.",
"Repeat every 5–7 days."
    ]
  };
}

else if (disease.includes("rust")) {
  selectedRemedy = {
    organic: [
      "Remove affected leaves",
      "Use baking soda spray"
    ],
    chemical: [
     "Apply Copper bactericide spray.",
"Use Streptomycin-based spray if severe.",
"Repeat every 5–7 days."
    ]
  };
}

else if (disease.includes("blight")) {
  selectedRemedy = {
    organic: [
  "Remove affected leaves immediately.",
"Use neem oil spray regularly.",
"Avoid excess moisture and waterlogging.",
"Maintain proper plant spacing."
    ],
    chemical: [
     "Apply Mancozeb fungicide.",
"Use Copper fungicide spray.",
"Apply Chlorothalonil.",
"Repeat every 7 days during infection."
    ]
  };
}

else if (disease.includes("healthy")) {
  selectedRemedy = {
    organic: [
      "Maintain watering",
      "Ensure sunlight"
    ],
    chemical: [
      "No chemical needed"
    ]
  };
}

/* -----------------------
SPEAK
------------------------*/
const speak = ()=>{
const text = `Crop ${crop}, Disease ${disease}`;
Speech.speak(text);
};

/* -----------------------
UI
------------------------*/
return (

<ScrollView style={styles.container}>

<Text style={styles.title}>Analysis</Text>

{imageUri && (
<Image source={{uri:imageUri}} style={styles.image}/>
)}

<View style={styles.card}>
<Text style={styles.label}>Crop: {crop}</Text>
<Text style={styles.label}>Disease: {disease}</Text>
<Text style={styles.label}>Confidence: {confidence}%</Text>
</View>

<View style={styles.card}>

<Text style={styles.heading}>🌿 Organic Remedies</Text>
{selectedRemedy.organic.map((item:string, index:number)=>(
<Text key={index} style={styles.item}>• {item}</Text>
))}

<Text style={styles.heading}>🧪 Chemical Remedies</Text>
{selectedRemedy.chemical.map((item:string, index:number)=>(
<Text key={index} style={styles.item}>• {item}</Text>
))}

</View>

<TouchableOpacity style={styles.btn} onPress={speak}>
<Text style={styles.btnText}>🔊 Speak</Text>
</TouchableOpacity>

</ScrollView>
);
}

/* -----------------------
STYLES
------------------------*/
const styles = StyleSheet.create({

container:{
flex:1,
padding:20,
backgroundColor:"#fff"
},

center:{
flex:1,
justifyContent:"center",
alignItems:"center",
backgroundColor:"#fff"
},

title:{
fontSize:22,
fontWeight:"bold",
textAlign:"center"
},

image:{
width:"100%",
height:250,
marginTop:15,
borderRadius:10
},

card:{
backgroundColor:"#f5f5f5",
padding:15,
marginTop:15,
borderRadius:10
},

label:{
fontSize:16,
marginVertical:5
},

heading:{
fontSize:18,
fontWeight:"bold",
marginTop:10
},

item:{
fontSize:14,
marginVertical:3
},

btn:{
marginTop:20,
backgroundColor:"green",
padding:12,
borderRadius:8,
alignItems:"center"
},

btnText:{
color:"#fff",
fontWeight:"bold"
}

});