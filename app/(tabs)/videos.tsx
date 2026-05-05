
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  StatusBar,
  ActivityIndicator,
  TouchableOpacity
} from "react-native";

import { useEffect, useRef, useState } from "react";
import YoutubePlayer from "react-native-youtube-iframe";

const { height, width } = Dimensions.get("window");

export default function Videos() {

  const [videos, setVideos] = useState<any[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const onViewRef = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setActiveIndex(viewableItems[0].index);
    }
  });

  const viewConfigRef = useRef({
    viewAreaCoveragePercentThreshold: 80
  });

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      setLoading(true);
      setError(null);

      const query = `
        "modern farming technology india"
        OR "precision agriculture india"
        OR "smart farming india"
        OR "drip irrigation technology"
        OR "organic farming methods india"
        OR "fertilizer application techniques"
        OR "farmers using new technology"
        OR "agricultural machinery india"
        OR "sustainable farming practices"
        OR "hydroponic farming india"
      `;

      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=15&regionCode=IN&order=relevance&key=AIzaSyBsJZiDH70YZqzJmcZzEZ6DYTL-OBNPJCw`
      );

      const data = await res.json();

      const filtered = data.items?.filter((item: any) => {
        if (!item.id.videoId) return false;

        const title = item.snippet.title.toLowerCase();
        const description = item.snippet.description?.toLowerCase() || "";

        // Filter for agriculture-related content
        const agriKeywords = [
          'farm', 'farmer', 'agriculture', 'farming', 'crop', 'fertilizer', 'pesticide',
          'technology', 'modern', 'smart', 'precision', 'irrigation', 'machinery',
          'tractor', 'harvest', 'plant', 'soil', 'organic', 'sustainable'
        ];

        const hasAgriContent = agriKeywords.some(keyword =>
          title.includes(keyword) || description.includes(keyword)
        );

        return hasAgriContent;
      });

      setVideos(filtered || []);

    } catch (error) {
      console.log(error);
      setError("Failed to load videos. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.main}>

      <StatusBar hidden />

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.appName}>🌱 AgriCropCare</Text>
        <Text style={styles.subtitle}>Educational Videos</Text>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Loading agricultural videos...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchVideos}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : videos.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>No videos available</Text>
        </View>
      ) : (
        <FlatList
          data={videos}
          pagingEnabled
          showsVerticalScrollIndicator={false}
          keyExtractor={(item) => item.id.videoId}
          onViewableItemsChanged={onViewRef.current}
          viewabilityConfig={viewConfigRef.current}
          renderItem={({ item, index }) => {

            const videoId = item.id.videoId;
            const isActive = index === activeIndex;

            return (

              <View style={styles.container}>

                {/* 🎬 YOUTUBE PLAYER */}
                <YoutubePlayer
                  height={height}
                  width={width}
                  play={isActive}
                  videoId={videoId}
                  webViewProps={{
                    allowsFullscreenVideo: true
                  }}
                />

                {/* VIDEO INFO OVERLAY */}
                <View style={styles.overlay}>
                  <View style={styles.videoInfo}>
                    <Text style={styles.title} numberOfLines={2}>
                      {item.snippet.title}
                    </Text>
                    <Text style={styles.channelName}>
                      {item.snippet.channelTitle}
                    </Text>
                    <Text style={styles.description} numberOfLines={3}>
                      {item.snippet.description}
                    </Text>
                  </View>

                  {/* VIDEO INDICATOR */}
                  <View style={styles.indicatorContainer}>
                    {videos.map((_, i) => (
                      <View
                        key={i}
                        style={[
                          styles.indicator,
                          i === index && styles.activeIndicator
                        ]}
                      />
                    ))}
                  </View>
                </View>

              </View>

            );
          }}
        />
      )}

    </View>
  );
}

const styles = StyleSheet.create({

  main: {
    flex: 1,
    backgroundColor: "black"
  },

  container: {
    height: height,
    width: width,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "black"
  },

  header: {
    position: "absolute",
    top: 40,
    left: 20,
    zIndex: 10
  },

  appName: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold"
  },

  subtitle: {
    color: "#4CAF50",
    fontSize: 14,
    marginTop: 2
  },

  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "black"
  },

  loadingText: {
    color: "#fff",
    fontSize: 16,
    marginTop: 10
  },

  errorText: {
    color: "#ff6b6b",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20
  },

  retryButton: {
    backgroundColor: "#4CAF50",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5
  },

  retryText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold"
  },

  emptyText: {
    color: "#fff",
    fontSize: 16
  },

  overlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: "rgba(0,0,0,0.7)"
  },

  videoInfo: {
    marginBottom: 15
  },

  title: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 5
  },

  channelName: {
    color: "#4CAF50",
    fontSize: 14,
    marginBottom: 8
  },

  description: {
    color: "#ccc",
    fontSize: 14,
    lineHeight: 20
  },

  indicatorContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center"
  },

  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.3)",
    marginHorizontal: 4
  },

  activeIndicator: {
    backgroundColor: "#4CAF50",
    width: 20
  }

});

