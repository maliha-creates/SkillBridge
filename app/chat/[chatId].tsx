// app/chat/[chatId].tsx
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "../../firebaseConfig";

interface Message {
  id: string;
  text: string;
  senderId: string;
  createdAt: any;
}

export default function ChatRoom() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");

  // 🔹 Fetch messages in real-time
  useEffect(() => {
    if (!chatId) return;
    const q = query(
      collection(db, "chats", chatId, "messages"),
      orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: Message[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Message, "id">),
      }));
      setMessages(list);
    });

    return unsubscribe;
  }, [chatId]);

  // 🔹 Send message & update chat preview
  const sendMessage = async () => {
    if (!auth.currentUser || !chatId || !text.trim()) return;

    // 1) add new message
    await addDoc(collection(db, "chats", chatId, "messages"), {
      text,
      senderId: auth.currentUser.uid,
      createdAt: serverTimestamp(),
    });

    // 2) update parent chat doc (lastMessage + lastUpdated)
    const chatRef = doc(db, "chats", chatId);
    await setDoc(
      chatRef,
      {
        lastMessage: text,
        lastUpdated: serverTimestamp(),
      },
      { merge: true }
    );

    setText("");
  };

  // 🔹 Handle call ending
  const startCall = () => {
    // Go to call screen first
    router.push(`/chat/${chatId}/call`);

    // ⏳ After ~1 hour (simulate class end) → go to rating
    setTimeout(() => {
      router.push(`/rating/${chatId}`);
    }, 1000 * 60 * 60); // 1 hour (adjust as needed)
  };

  return (
    <View style={styles.container}>
      {/* Chat Messages */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View
            style={[
              styles.message,
              item.senderId === auth.currentUser?.uid
                ? styles.myMessage
                : styles.theirMessage,
            ]}
          >
            <Text style={styles.messageText}>{item.text}</Text>
          </View>
        )}
      />

      {/* Start Call Button */}
      <TouchableOpacity style={styles.callBtn} onPress={startCall}>
        <Text style={{ color: "white", fontWeight: "bold" }}>
          Start Video Class
        </Text>
      </TouchableOpacity>

      {/* Message Input */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Type a message..."
          placeholderTextColor="#888"
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "black" },
  message: {
    padding: 10,
    margin: 5,
    borderRadius: 10,
    maxWidth: "75%",
  },
  myMessage: {
    backgroundColor: "#4CAF50",
    alignSelf: "flex-end",
  },
  theirMessage: {
    backgroundColor: "#333",
    alignSelf: "flex-start",
  },
  messageText: { color: "white" },
  inputRow: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: "#222",
  },
  input: {
    flex: 1,
    backgroundColor: "#222",
    color: "white",
    padding: 10,
    borderRadius: 8,
    marginRight: 10,
  },
  sendBtn: {
    backgroundColor: "#007AFF",
    padding: 10,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  sendText: { color: "white", fontWeight: "bold" },
  callBtn: {
    backgroundColor: "#E91E63",
    padding: 12,
    margin: 8,
    borderRadius: 8,
    alignItems: "center",
  },
});
