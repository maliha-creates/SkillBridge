// app/certificate/[chatId].tsx
import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { db } from "../../firebaseConfig";

export default function CertificateScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const router = useRouter();

  const [teacherName, setTeacherName] = useState("");
  const [subject, setSubject] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    const fetchChatData = async () => {
      if (!chatId) return;
      try {
        const chatRef = doc(db, "chats", chatId);
        const chatSnap = await getDoc(chatRef);

        if (chatSnap.exists()) {
          const data = chatSnap.data();
          setTeacherName(data.teacherName || "Unknown Teacher");
          setSubject(data.subject || "Unknown Subject");
          setDate(new Date().toLocaleDateString());
        }
      } catch (err) {
        console.error("Error fetching chat data:", err);
      }
    };

    fetchChatData();
  }, [chatId]);

  return (
    <ImageBackground
      source={require("../../assets/certificates/certificate.png")} // ✅ use your Canva design
      style={styles.bg}
    >
      <View style={styles.overlay}>
        <Text style={styles.title}>Certificate of Teaching Excellence</Text>
        <Text style={styles.subtitle}>This is proudly presented to</Text>
        <Text style={styles.name}>{teacherName}</Text>
        <Text style={styles.text}>
          For successfully conducting a SkillBridge Peer-to-Peer Learning Session on
        </Text>
        <Text style={styles.subject}>{subject}</Text>
        <Text style={styles.date}>Issued on {date}</Text>

        {/* Back to Home Button */}
        <TouchableOpacity style={styles.btn} onPress={() => router.push("/(tabs)/profile")}>
          <Text style={styles.btnText}>🏠 Back to Profile</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, resizeMode: "cover", justifyContent: "center" },
  overlay: { alignItems: "center", padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", color: "#333", marginTop: 20 },
  subtitle: { fontSize: 16, marginTop: 10 },
  name: { fontSize: 28, fontWeight: "bold", marginTop: 20, color: "#222" },
  text: { fontSize: 16, marginTop: 20, textAlign: "center" },
  subject: { fontSize: 20, fontWeight: "bold", marginTop: 10, color: "#000" },
  date: { fontSize: 14, marginTop: 40 },
  btn: {
    marginTop: 40,
    backgroundColor: "#4CAF50",
    padding: 12,
    borderRadius: 8,
  },
  btnText: { color: "white", fontWeight: "bold", fontSize: 16 },
});
