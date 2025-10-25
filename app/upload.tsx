// app/upload.tsx
import * as DocumentPicker from "expo-document-picker";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db, storage } from "../firebaseConfig";

const SUBJECTS = [
  "English", "Bangla", "Physics", "Chemistry", "Biology",
  "Mathematics", "History", "Geography", "Civics", "Economics",
  "Accounting", "Business Studies", "Finance", "ICT", "Creative"
];

export default function UploadScreen() {
  const user = auth.currentUser;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState("");
  const [useYouTubeLink, setUseYouTubeLink] = useState(true);
  const [youtubeLink, setYoutubeLink] = useState("");
  const [pickedFile, setPickedFile] = useState<{ uri: string; name?: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [showSubjectPicker, setShowSubjectPicker] = useState(false);

  // ✅ Pick a video file
  const pickVideoFile = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: "video/*",
      });

      if (!res.canceled && res.assets && res.assets.length > 0) {
        const file = res.assets[0];
        setPickedFile({ uri: file.uri, name: file.name });
        Alert.alert("✅ Video selected", file.name || "video");
      }
    } catch (err: any) {
      Alert.alert("⚠️ Error", err.message || "Could not pick file");
    }
  };

  // ✅ Upload
  const handleUpload = async () => {
    if (!title.trim() || !subject.trim()) {
      Alert.alert("Missing info", "Please provide a title and select a subject.");
      return;
    }

    if (useYouTubeLink) {
      if (!youtubeLink.trim()) {
        Alert.alert("Missing link", "Please paste a YouTube link or switch to file upload.");
        return;
      }
    } else {
      if (!pickedFile) {
        Alert.alert("No file", "Please pick a video file from your device.");
        return;
      }
    }

    setUploading(true);

    try {
      const meta: any = {
        title: title.trim(),
        description: description.trim(),
        subject: subject.trim().toLowerCase(),
        uploaderId: user?.uid || null,
        createdAt: serverTimestamp(),
      };

      if (useYouTubeLink) {
        meta.youtubeLink = youtubeLink.trim();
        await addDoc(collection(db, "videos"), meta);
        Alert.alert("✅ Uploaded", "YouTube link saved successfully.");
      } else {
        const response = await fetch(pickedFile!.uri);
        const blob = await response.blob();

        const filename = `${user?.uid || "anon"}_${Date.now()}_${(pickedFile!.name || "video").replace(/\s+/g, "_")}`;
        const storageRef = ref(storage, `videos/${filename}`);

        await uploadBytes(storageRef, blob);
        const downloadURL = await getDownloadURL(storageRef);

        meta.videoUrl = downloadURL;
        await addDoc(collection(db, "videos"), meta);

        Alert.alert("✅ Uploaded", "Video file uploaded successfully.");
        setPickedFile(null);
      }

      // reset form
      setTitle("");
      setDescription("");
      setSubject("");
      setYoutubeLink("");
      setShowSubjectPicker(false);
    } catch (error: any) {
      Alert.alert("Upload failed", error.message || String(error));
    } finally {
      setUploading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>📤 Upload a Lesson</Text>

      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Title"
        placeholderTextColor="#aaa"
        style={styles.input}
      />

      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Short description (optional)"
        placeholderTextColor="#aaa"
        style={[styles.input, { height: 100 }]}
        multiline
      />

      <TouchableOpacity style={styles.subjectSelector} onPress={() => setShowSubjectPicker((s) => !s)}>
        <Text style={{ color: subject ? "white" : "#999" }}>
          {subject ? subject : "Select subject"}
        </Text>
      </TouchableOpacity>

      {showSubjectPicker && (
        <View style={styles.subjectGrid}>
          {SUBJECTS.map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.subjectBoxSmall, subject === s ? styles.subjectBoxSelected : null]}
              onPress={() => { setSubject(s); setShowSubjectPicker(false); }}
            >
              <Text style={{ color: "white" }}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={{ flexDirection: "row", marginVertical: 10, gap: 10 }}>
        <TouchableOpacity
          onPress={() => setUseYouTubeLink(true)}
          style={[styles.modeBtn, useYouTubeLink ? styles.modeBtnActive : null]}
        >
          <Text style={{ color: "white" }}>YouTube Link</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setUseYouTubeLink(false)}
          style={[styles.modeBtn, !useYouTubeLink ? styles.modeBtnActive : null]}
        >
          <Text style={{ color: "white" }}>Upload File</Text>
        </TouchableOpacity>
      </View>

      {useYouTubeLink ? (
        <TextInput
          value={youtubeLink}
          onChangeText={setYoutubeLink}
          placeholder="Paste YouTube link here"
          placeholderTextColor="#aaa"
          style={styles.input}
        />
      ) : (
        <TouchableOpacity style={styles.pickBtn} onPress={pickVideoFile}>
          <Text style={{ color: "white" }}>
            {pickedFile ? `✅ ${pickedFile.name}` : "Pick a Video File"}
          </Text>
        </TouchableOpacity>
      )}

      {uploading ? (
        <ActivityIndicator size="large" color="#4CAF50" style={{ marginTop: 20 }} />
      ) : (
        <Button title="Upload" onPress={handleUpload} color="#4CAF50" />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "black", flexGrow: 1, alignItems: "center" },
  header: { fontSize: 20, color: "white", marginBottom: 12, fontWeight: "700" },
  input: {
    width: "100%",
    backgroundColor: "#222",
    color: "white",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  subjectSelector: {
    width: "100%",
    padding: 12,
    backgroundColor: "#222",
    borderRadius: 8,
    marginBottom: 8,
  },
  subjectGrid: { width: "100%", flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginBottom: 12 },
  subjectBoxSmall: {
    backgroundColor: "#333",
    padding: 10,
    margin: 6,
    borderRadius: 8,
    minWidth: "28%",
    alignItems: "center",
  },
  subjectBoxSelected: { backgroundColor: "#4CAF50" },
  modeBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#333",
    borderRadius: 8,
  },
  modeBtnActive: { backgroundColor: "#4CAF50" },
  pickBtn: {
    backgroundColor: "#555",
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    alignItems: "center",
  },
});

