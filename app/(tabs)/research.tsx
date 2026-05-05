import {
View,
Text,
StyleSheet,
ScrollView,
ActivityIndicator,
TouchableOpacity,
Image
} from "react-native";
import { useEffect, useState } from "react";
import { useLanguage } from '@/contexts/LanguageContext';

export default function Research(){

const [news,setNews] = useState<any[]>([]);
const [loading,setLoading] = useState(true);
const { language, t } = useLanguage();
const [translated,setTranslated] = useState<any>({});


/* --------------------------
FETCH NEWS
--------------------------*/

useEffect(()=>{

fetch(
"https://newsapi.org/v2/everything?q=crop disease OR plant disease OR agriculture research OR farming technology OR pest control agriculture&sortBy=publishedAt&apiKey=3b5dce72a318465e97d51e46a2f97730"
)
.then(res=>res.json())
.then(data=>{

const filtered = data.articles.filter((item:any)=>
item.title?.toLowerCase().includes("crop") ||
item.title?.toLowerCase().includes("plant") ||
item.title?.toLowerCase().includes("disease") ||
item.title?.toLowerCase().includes("farming") ||
item.title?.toLowerCase().includes("agriculture")
);

setNews(filtered.slice(0,10)); // limit for performance
setLoading(false);

})
.catch(()=>{
setLoading(false);
});

},[]);


/* --------------------------
TRANSLATE FUNCTION
--------------------------*/

const translateText = async(text:string)=>{

if(language==="en") return text;

try{

const response = await fetch(
`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${language}&dt=t&q=${encodeURIComponent(text)}`
);

const result = await response.json();

return result[0][0][0];

}catch{
return text;
}

};


/* --------------------------
TRANSLATE ARTICLES
--------------------------*/

useEffect(()=>{

if(news.length===0) return;

const translateAll = async()=>{

const translatedData:any = {};

for(let item of news){

translatedData[item.title] = await translateText(item.title);
translatedData[item.description] = await translateText(item.description || "");

}

setTranslated(translatedData);

};

translateAll();

},[language,news]);


/* --------------------------
LOADING
--------------------------*/

if(loading){
return <ActivityIndicator size="large" style={{marginTop:50}}/>
}


/* --------------------------
UI
--------------------------*/

return(

<ScrollView style={styles.container}>

{/* HEADER */}

<View style={styles.header}>

<Text style={styles.heading}>
🔬 {t('research')}
</Text>

</View>


{/* NEWS */}

{news.map((item,index)=>(

<View key={index} style={styles.card}>

{item.urlToImage && (
<Image
source={{ uri: item.urlToImage }}
style={styles.articleImage}
resizeMode="cover"
/>
)}

<Text
style={styles.title}
numberOfLines={3}
adjustsFontSizeToFit
>
{translated[item.title] || item.title}
</Text>

<Text
style={styles.desc}
numberOfLines={4}
adjustsFontSizeToFit
>
{translated[item.description] || item.description}
</Text>

</View>

))}

</ScrollView>

);

}


/* --------------------------
STYLES
--------------------------*/

const styles = StyleSheet.create({

container:{
flex:1,
backgroundColor:"#F4F6F3",
padding:20
},

header:{
flexDirection:"row",
justifyContent:"space-between",
alignItems:"center",
marginBottom:20
},

heading:{
fontSize:22,
fontWeight:"bold",
color:"#2E7D32"
},

languageRow:{
flexDirection:"row",
gap:8
},

langButton:{
paddingVertical:5,
paddingHorizontal:10,
borderRadius:10,
backgroundColor:"#E8F5E9"
},

langActive:{
backgroundColor:"#2E7D32"
},

langText:{
fontWeight:"bold",
color:"#2E7D32"
},

langTextActive:{
color:"white"
},

card:{
backgroundColor:"white",
padding:15,
borderRadius:12,
marginBottom:15,
elevation:3
},

articleImage:{
width:"100%",
height:150,
borderRadius:8,
marginBottom:10
},

title:{
fontWeight:"bold",
fontSize:15
},

desc:{
marginTop:5,
color:"#555"
}

});