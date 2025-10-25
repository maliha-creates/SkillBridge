// app/wanted.tsx
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "../firebaseConfig";


export default function WantedScreen() {
  const user = auth.currentUser;
  const router = useRouter();
  const params = useLocalSearchParams();

  const initialQ = typeof params.q === "string" ? params.q : "";

  // Form fields for posting
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [subject, setSubject] = useState("");

  // data + search
  const [wantedList, setWantedList] = useState<any[]>([]);
  const [search, setSearch] = useState(initialQ);
  const [filteredList, setFilteredList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // load wanted posts (realtime)
  useEffect(() => {
    const q = query(collection(db, "wantedTopics"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const arr: any[] = [];
      snap.forEach((d) => arr.push({ id: d.id, ...d.data() }));
      setWantedList(arr);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // update search when URL param changes (user navigated from home)
  useEffect(() => {
    setSearch(initialQ);
  }, [initialQ]);

  // filter list whenever list or search changes
  useEffect(() => {
    if (!search || !search.trim()) {
      setFilteredList(wantedList);
      return;
    }
    const s = search.trim().toLowerCase();
    setFilteredList(
      wantedList.filter(
        (w) =>
          w.title?.toLowerCase().includes(s) ||
          w.subject?.toLowerCase().includes(s) ||
          w.details?.toLowerCase().includes(s)
      )
    );
  }, [search, wantedList]);

  const postWanted = async () => {
    if (!user) {
      Alert.alert("Please login", "You need to be signed in to post a request.");
      return;
    }
    if (!title.trim() || !subject.trim()) {
      Alert.alert("Missing fields", "Please provide a title and subject.");
      return;
    }
    try {
      await addDoc(collection(db, "wantedTopics"), {
        title: title.trim(),
        details: details.trim(),
        subject: subject.trim().toLowerCase(),
        requesterId: user.uid,
        createdAt: serverTimestamp(),
      });
      setTitle("");
      setDetails("");
      setSubject("");
      Alert.alert("Posted", "Your request has been posted.");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Could not post request");
    }
  };

  // create/open chat (deterministic id)
  const handleICanTeach = async (wanted: any) => {
    if (!user) {
      Alert.alert("Please login", "Sign in to offer teaching.");
      return;
    }
    if (wanted.requesterId === user.uid) {
      Alert.alert("Hold on", "You posted this request — you can't offer to yourself.");
      return;
    }
    try {
      const chatId = await createChatIfNotExists(wanted.requesterId, user.uid);
      router.push(`/chat/${chatId}` as any);
    } catch (err: any) {
      Alert.alert("Error", err.message || "Could not create offer/chat.");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>🙋‍♀️ I want to learn</Text>

      <TextInput
        placeholder="Topic title (e.g. Quantum entanglement)"
        placeholderTextColor="#aaa"
        value={title}
        onChangeText={setTitle}
        style={styles.input}
      />
      <TextInput
        placeholder="Details (optional)"
        placeholderTextColor="#aaa"
        value={details}
        onChangeText={setDetails}
        style={[styles.input, { height: 80 }]}
        multiline
      />
      <TextInput
        placeholder="Subject (e.g. physics)"
        placeholderTextColor="#aaa"
        value={subject}
        onChangeText={setSubject}
        style={styles.input}
      />

      <Button title="Post Request" onPress={postWanted} color="#4CAF50" />

      {/* Search bar for wanted topics */}
      <TextInput
        placeholder="Search wanted topics..."
        placeholderTextColor="#aaa"
        value={search}
        onChangeText={setSearch}
        style={[styles.input, { marginTop: 20 }]}
      />

      <Text style={styles.subHeader}>Results</Text>
      {loading ? <Text style={{ color: "#aaa" }}>Loading...</Text> : null}

      {filteredList.map((w) => (
        <View key={w.id} style={styles.card}>
          <Text style={styles.cardTitle}>🔎 {w.title}</Text>
          <Text style={styles.cardSubject}>{w.subject}</Text>
          {w.details ? <Text style={styles.cardDetails}>{w.details}</Text> : null}
          <TouchableOpacity style={styles.offerBtn} onPress={() => handleICanTeach(w)}>
            <Text style={{ color: "white" }}>I can teach this</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

/** Helper to create deterministic chat id and doc if missing */
async function createChatIfNotExists(uidA: string, uidB: string) {
  const { db } = await import("../firebaseConfig");
  const { doc, getDoc, setDoc, serverTimestamp } = await import("firebase/firestore");

  const [minUid, maxUid] = uidA < uidB ? [uidA, uidB] : [uidB, uidA];
  const chatId = `${minUid}_${maxUid}`;
  const chatRef = doc(db, "chats", chatId);
  const snap = await getDoc(chatRef);
  if (!snap.exists()) {
    await setDoc(chatRef, {
      participants: [uidA, uidB],
      lastMessage: "",
      lastUpdated: serverTimestamp(),
    });
  }
  return chatId;
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "black", flexGrow: 1 },
  header: { fontSize: 20, color: "white", marginBottom: 12, fontWeight: "700", textAlign: "center" },
  subHeader: { color: "white", marginTop: 20, marginBottom: 8, fontWeight: "700" },
  input: { backgroundColor: "#222", color: "white", padding: 12, borderRadius: 8, marginBottom: 10 },
  card: { backgroundColor: "#111", padding: 12, borderRadius: 8, marginBottom: 12 },
  cardTitle: { color: "white", fontWeight: "700", fontSize: 16 },
  cardSubject: { color: "#4CAF50", marginTop: 6, marginBottom: 6 },
  cardDetails: { color: "#ccc" },
  offerBtn: { backgroundColor: "#4CAF50", padding: 8, borderRadius: 6, marginTop: 12, alignItems: "center" },
});

