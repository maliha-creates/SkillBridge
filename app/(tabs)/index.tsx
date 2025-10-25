// app/(tabs)/index.tsx
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const SUBJECTS = [
  "English", "Bangla", "Physics", "Chemistry", "Biology",
  "Mathematics", "History", "Geography", "Civics", "Economics",
  "Accounting", "Business Studies", "Finance", "ICT", "Creative"
];

export default function HomeScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");

  // filtered subjects for live UI filtering
  const filteredSubjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return SUBJECTS;
    return SUBJECTS.filter((s) => s.toLowerCase().includes(q));
  }, [search]);

  const onSubmitSearch = () => {
    const q = search.trim();
    if (!q) return;
    // navigate to wanted page with query param (so Wanted page starts with this search)
    router.push(`/wanted?q=${encodeURIComponent(q)}` as any);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>🏠 Welcome to SkillBridge!</Text>

      {/* Search bar */}
      <View style={styles.searchRow}>
        <TextInput
          placeholder="Search subjects or wanted topics..."
          placeholderTextColor="#999"
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={onSubmitSearch}
          style={styles.searchInput}
        />
        <TouchableOpacity style={styles.searchBtn} onPress={onSubmitSearch}>
          <Text style={{ color: "white" }}>Search</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.uploadBtn}
        onPress={() => router.push("/upload" as any)}
      >
        <Text style={styles.uploadText}>📤 Upload Your Video</Text>
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.grid}>
        {filteredSubjects.map((subject, index) => (
          <TouchableOpacity
            key={index}
            style={styles.subjectBox}
            onPress={() => router.push(`/courses/${subject.toLowerCase()}` as any)}
          >
            <Text style={styles.subjectText}>{subject}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "black", padding: 18 },
  header: { fontSize: 22, fontWeight: "700", color: "white", marginBottom: 12, textAlign: "center" },

  searchRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
    alignItems: "center",
  },
  searchInput: {
    flex: 1,
    backgroundColor: "#222",
    color: "white",
    padding: 10,
    borderRadius: 8,
  },
  searchBtn: {
    backgroundColor: "#4CAF50",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
  },

  uploadBtn: {
    backgroundColor: "#4CAF50",
    padding: 14,
    borderRadius: 10,
    marginBottom: 16,
    alignItems: "center",
  },
  uploadText: { color: "white", fontSize: 16, fontWeight: "700" },

  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", paddingBottom: 40 },
  subjectBox: {
    backgroundColor: "#222",
    width: "46%",
    margin: 6,
    padding: 18,
    borderRadius: 10,
    alignItems: "center",
  },
  subjectText: { color: "white", fontSize: 16, fontWeight: "700" },
});




