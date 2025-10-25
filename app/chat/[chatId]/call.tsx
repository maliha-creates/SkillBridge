// app/chat/[chatId]/call.tsx
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { WebView } from "react-native-webview";

export default function CallScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const router = useRouter();
  const [callEnded, setCallEnded] = useState(false);

  const room = encodeURIComponent(chatId || `skillbridge-${Date.now()}`);
  const url = `https://meet.jit.si/${room}#config.startWithAudioMuted=false&config.startWithVideoMuted=false`;

  return (
    <View style={styles.container}>
      {callEnded ? (
        <View style={styles.endContainer}>
          <Text style={styles.endText}>📞 Call Ended</Text>
          <TouchableOpacity
            style={styles.rateBtn}
            onPress={() =>
              router.push({
                pathname: "/rating/[chatId]",
                params: { chatId: chatId as string },
              })
            }
          >
            <Text style={styles.rateText}>⭐ Rate Teacher Now</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <WebView
          source={{ uri: url }}
          style={{ flex: 1 }}
          startInLoadingState
          renderLoading={() => (
            <ActivityIndicator size="large" color="#4CAF50" style={{ marginTop: 50 }} />
          )}
          // When user closes Jitsi call manually → mark call as ended
          onNavigationStateChange={(event) => {
            if (event.url.includes("close")) {
              setCallEnded(true);
            }
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "black" },
  endContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  endText: { color: "white", fontSize: 18, marginBottom: 20 },
  rateBtn: {
    backgroundColor: "#E91E63",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  rateText: { color: "white", fontWeight: "bold", fontSize: 16 },
});
