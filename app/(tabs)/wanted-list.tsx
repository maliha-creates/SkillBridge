import { signInWithEmailAndPassword } from "firebase/auth";
import React from "react";
import { Alert, Button, StyleSheet, Text, View } from "react-native";
import { auth } from "../../firebaseConfig"; // adjust path if needed

export default function WantedList() {

  const handleLogin = async () => {
    try {
      // test login (replace with real email & password or your login form later)
      const userCredential = await signInWithEmailAndPassword(auth, "test@example.com", "123456");
      const user = userCredential.user;
      Alert.alert("Success", `Logged in as ${user.email}`);
    } catch (error: any) {
      Alert.alert("Login Error", error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Wanted List</Text>
      <Button title="Login" onPress={handleLogin} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20,
  },
});
