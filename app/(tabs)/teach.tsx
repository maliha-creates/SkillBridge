// app/(tabs)/teach.tsx
import { router } from "expo-router";
import { collection, doc, getDoc, getDocs, serverTimestamp, setDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { auth, db } from "../../firebaseConfig";

// Firestore document shape
interface WantedSubjectData {
  subject: string;
  userId: string;
}

// App-side type (with Firestore id)
interface WantedSubject extends WantedSubjectData {
  id: string;
}

export default function TeachScreen() {
  const [subjects, setSubjects] = useState<WantedSubject[]>([]);

  // Fetch all wanted subjects from Firestore
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "wantedSubjects"));
        const list: WantedSubject[] = querySnapshot.docs.map((docSnap) => {
          const data = docSnap.data() as WantedSubjectData;
          return { id: docSnap.id, ...data };
        });
        setSubjects(list);
      } catch (error) {
        console.error("Error fetching subjects:", error);
      }
    };

    fetchSubjects();
  }, []);

  // Handle "I can teach this" → Create / Open chat
  const handleOffer = async (subject: WantedSubject) => {
    if (!auth.currentUser) {
      Alert.alert("⚠️ Login required", "You need to be logged in to offer teaching.");
      return;
    }

    const teacherId = auth.currentUser.uid;
    const learnerId = subject.userId;
    const chatId = teacherId < learnerId ? `${teacherId}_${learnerId}` : `${learnerId}_${teacherId}`;

    try {
      const chatRef = doc(db, "chats", chatId);
      const chatSnap = await getDoc(chatRef);

      if (!chatSnap.exists()) {
        await setDoc(chatRef, {
          teacherId,
          learnerId,
          subject: subject.subject,
          createdAt: serverTimestamp(),
        });
      }

      // Redirect to chat page
      router.push(`/chat/${chatId}`);
    } catch (error) {
      console.error("Error creating chat:", error);
      Alert.alert("⚠️ Error", "Could not start chat.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>📚 Students want to learn:</Text>
      <FlatList
        data={subjects}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.subjectBox}>
            <Text style={styles.subjectText}>{item.subject}</Text>
            <TouchableOpacity
              style={styles.offerBtn}
              onPress={() => handleOffer(item)}
            >
              <Text style={styles.offerText}>I can teach this</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "black", padding: 20 },
  header: { fontSize: 20, fontWeight: "bold", color: "white", marginBottom: 15 },
  subjectBox: {
    backgroundColor: "#222",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  subjectText: { color: "white", fontSize: 16, marginBottom: 10 },
  offerBtn: {
    backgroundColor: "#4CAF50",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  offerText: { color: "white", fontWeight: "bold" },
});







