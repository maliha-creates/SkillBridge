import React from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const courses = [
  { id: "1", title: "React Native for Beginners", level: "Beginner", duration: "5h" },
  { id: "2", title: "Advanced JavaScript", level: "Intermediate", duration: "8h" },
  { id: "3", title: "UI/UX Design Basics", level: "Beginner", duration: "3h" },
  { id: "4", title: "Backend with Node.js", level: "Advanced", duration: "10h" },
];

export default function CoursesScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.header}>📚 Courses</Text>
      <FlatList
        data={courses}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.details}>
              {item.level} • {item.duration}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "black", padding: 20 },
  header: { fontSize: 26, fontWeight: "bold", color: "white", marginBottom: 20, textAlign: "center" },
  card: { 
    backgroundColor: "#1e1e1e", 
    padding: 15, 
    borderRadius: 10, 
    marginBottom: 15, 
    borderWidth: 1, 
    borderColor: "#333"
  },
  title: { fontSize: 18, fontWeight: "600", color: "white" },
  details: { fontSize: 14, color: "gray", marginTop: 5 },
});

