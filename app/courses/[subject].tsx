// app/courses/[subject].tsx
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../../firebaseConfig";

export default function SubjectPage() {
  const { subject } = useLocalSearchParams<{ subject: string }>();
  const router = useRouter();

  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!subject) return;

    const q = query(
      collection(db, "videos"),
      where("subject", "==", subject.toLowerCase()),
      orderBy("createdAt", "desc")
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const items: any[] = [];
      snapshot.forEach((doc) => items.push({ id: doc.id, ...doc.data() }));
      setVideos(items);
      setLoading(false);
    });

    return () => unsub();
  }, [subject]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>📚 {subject} Lessons</Text>

      {videos.length === 0 ? (
        <Text style={{ color: "#aaa", marginTop: 20 }}>No lessons yet for {subject}</Text>
      ) : (
        videos.map((video) => (
          <TouchableOpacity
            key={video.id}
            style={styles.card}
            onPress={() => {
              if (video.youtubeLink) {
                Linking.openURL(video.youtubeLink);
              } else if (video.videoUrl) {
                Linking.openURL(video.videoUrl);
              }
            }}
          >
            <Text style={styles.title}>{video.title}</Text>
            {video.description ? <Text style={styles.desc}>{video.description}</Text> : null}
            <Text style={styles.link}>
              {video.youtubeLink ? "▶️ YouTube Video" : "📂 Uploaded File"}
            </Text>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "black", flexGrow: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "black" },
  header: { fontSize: 22, fontWeight: "bold", color: "white", marginBottom: 20, textAlign: "center" },
  card: {
    backgroundColor: "#222",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  title: { fontSize: 18, fontWeight: "bold", color: "white" },
  desc: { fontSize: 14, color: "#ccc", marginVertical: 5 },
  link: { fontSize: 14, color: "#4CAF50", marginTop: 5 },
});
 