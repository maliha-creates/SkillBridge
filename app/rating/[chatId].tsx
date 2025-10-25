// app/rating/[chatId].tsx
import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, setDoc } from "firebase/firestore";
import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { auth, db } from "../../firebaseConfig";

export default function RatingScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const router = useRouter();

  const [stars, setStars] = useState(0);

  const submitRating = async () => {
    if (!chatId || !auth.currentUser) return;

    try {
      const ratingRef = doc(db, "ratings", `${chatId}_${auth.currentUser.uid}`);
      await setDoc(ratingRef, {
        teacherId: "teacher123", // replace with real teacherId from chat if stored
        studentId: auth.currentUser.uid,
        stars,
        createdAt: new Date(),
      });

      if (stars === 5) {
        // ⭐ If 5 stars → go to certificate
        router.push(`/certificate/${chatId}`);
      } else {
        // Otherwise → back to profile
        router.push("/(tabs)/profile");
      }
    } catch (error) {
      console.error("Error saving rating:", error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Rate your teacher</Text>

      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((s) => (
          <TouchableOpacity key={s} onPress={() => setStars(s)}>
            <Text style={[styles.star, stars >= s && styles.activeStar]}>★</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.submitBtn} onPress={submitRating}>
        <Text style={styles.submitText}>Submit Rating</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "black" },
  title: { fontSize: 20, color: "white", marginBottom: 20 },
  starsRow: { flexDirection: "row", marginBottom: 30 },
  star: { fontSize: 40, color: "#555", marginHorizontal: 5 },
  activeStar: { color: "#FFD700" },
  submitBtn: {
    backgroundColor: "#4CAF50",
    padding: 12,
    borderRadius: 8,
  },
  submitText: { color: "white", fontWeight: "bold", fontSize: 16 },
});

