// app/(tabs)/inbox.tsx
import { useRouter } from "expo-router";
import { collection, DocumentData, onSnapshot, query, where } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { auth, db } from "../../firebaseConfig";

interface Chat {
  id: string;
  participants: string[];
  subject: string;
  lastMessage: string;
}

export default function InboxScreen() {
  const [chats, setChats] = useState<Chat[]>([]);
  const router = useRouter();
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "chats"),
      where("participants", "array-contains", user.uid)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const list: Chat[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data() as DocumentData;
        list.push({
          id: doc.id,
          participants: data.participants,
          subject: data.subject,
          lastMessage: data.lastMessage || "",
        });
      });
      setChats(list);
    });

    return () => unsubscribe();
  }, [user]);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>📨 Your Chats</Text>

      <FlatList
        data={chats}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.chatBox}
            onPress={() => router.push(`/chat/${item.id}`)}
          >
            <Text style={styles.subject}>{item.subject}</Text>
            <Text style={styles.lastMessage}>{item.lastMessage}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "black", padding: 20 },
  header: { fontSize: 20, fontWeight: "bold", color: "white", marginBottom: 15 },
  chatBox: {
    backgroundColor: "#222",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  subject: { color: "white", fontSize: 16, fontWeight: "bold" },
  lastMessage: { color: "gray", marginTop: 5 },
});

