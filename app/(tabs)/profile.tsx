import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db, storage } from "../../firebaseConfig";

export default function ProfileScreen() {
  const [profilePic, setProfilePic] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [country, setCountry] = useState("");
  const [studentClass, setStudentClass] = useState("");

  // 🔑 For login
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const user = auth.currentUser;
  const router = useRouter();

  // ✅ Realtime Firestore listener for profile
  useEffect(() => {
    if (!user) return;

    const docRef = doc(db, "users", user.uid);

    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setProfilePic(data.profilePic || null);
        setName(data.name || "");
        setAge(data.age || "");
        setCountry(data.country || "");
        setStudentClass(data.studentClass || "");
      }
    });

    return () => unsubscribe();
  }, [user]);

  // ✅ Pick and upload new image
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      try {
        const response = await fetch(result.assets[0].uri);
        const blob = await response.blob();
        const imageRef = ref(storage, `profilePics/${user?.uid}.jpg`);

        await uploadBytes(imageRef, blob);
        const url = await getDownloadURL(imageRef);

        setProfilePic(url);

        await setDoc(doc(db, "users", user!.uid), { profilePic: url }, { merge: true });
        Alert.alert("✅ Success", "Profile picture updated!");
      } catch (error: any) {
        Alert.alert("⚠️ Error", error.message);
      }
    }
  };

  // ✅ Remove profile picture
  const removeImage = async () => {
    if (!user) return;
    const imageRef = ref(storage, `profilePics/${user.uid}.jpg`);

    try {
      await deleteObject(imageRef);
      await setDoc(doc(db, "users", user.uid), { profilePic: null }, { merge: true });

      setProfilePic(null);
      Alert.alert("✅ Removed", "Profile picture removed!");
    } catch (error) {
      Alert.alert("⚠️ Error", "No profile picture to remove.");
    }
  };

  // ✅ Save text info to Firestore
  const saveProfile = async () => {
    if (!user) return;
    try {
      await setDoc(
        doc(db, "users", user.uid),
        { name, age, country, studentClass },
        { merge: true }
      );
      Alert.alert("✅ Success", "Your profile has been updated!");
    } catch (error: any) {
      Alert.alert("⚠️ Error", error.message);
    }
  };

  // ✅ Logout
  const handleLogout = async () => {
    try {
      await signOut(auth);
      setProfilePic(null);
      setName("");
      setAge("");
      setCountry("");
      setStudentClass("");
      Alert.alert("✅ Logged out", "You have been logged out successfully.");
    } catch (error: any) {
      Alert.alert("⚠️ Error", error.message);
    }
  };

  // ✅ Login
  const handleLogin = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      Alert.alert("✅ Success", "You are now logged in!");
      router.replace("/(tabs)"); 
    } catch (error: any) {
      Alert.alert("⚠️ Error", error.message);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={pickImage}>
        {profilePic ? (
          <Image source={{ uri: profilePic }} style={styles.profileImage} />
        ) : (
          <View style={[styles.profileImage, styles.placeholder]}>
            <Text style={{ color: "white" }}>Add Photo</Text>
          </View>
        )}
      </TouchableOpacity>

      {profilePic !== null && (
        <Button title="Remove Profile Picture" onPress={removeImage} color="orange" />
      )}

      <TextInput
        style={styles.input}
        placeholder="Name"
        placeholderTextColor="gray"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="Age"
        placeholderTextColor="gray"
        value={age}
        onChangeText={setAge}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder="Country"
        placeholderTextColor="gray"
        value={country}
        onChangeText={setCountry}
      />
      <TextInput
        style={styles.input}
        placeholder="Class"
        placeholderTextColor="gray"
        value={studentClass}
        onChangeText={setStudentClass}
      />

      <Button title="Save Profile" onPress={saveProfile} color="green" />

      <View style={{ marginTop: 20 }}>
        <Button title="Logout" onPress={handleLogout} color="red" />
      </View>

      {/* 🔥 Added login inputs + button */}
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="gray"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="gray"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <View style={{ marginTop: 10 }}>
        <Button title="Login" onPress={handleLogin} color="blue" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "black",
    padding: 20,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 20,
  },
  placeholder: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#555",
  },
  input: {
    width: "80%",
    backgroundColor: "#222",
    color: "white",
    padding: 10,
    borderRadius: 8,
    marginVertical: 8,
  },
});










