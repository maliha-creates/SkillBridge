import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text } from "react-native";
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/useColorScheme';

// Import fonts
import { Pacifico_400Regular, useFonts as usePacificoFonts } from "@expo-google-fonts/pacifico";
import { useFonts as useLocalFonts } from "expo-font";

export default function RootLayout() {
  const colorScheme = useColorScheme();

  // Load Google (Pacifico) + Local (SpaceMono) fonts
  const [pacificoLoaded] = usePacificoFonts({
    Pacifico_400Regular,
  });

  const [localLoaded] = useLocalFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  if (!pacificoLoaded || !localLoaded) {
    return <Text>Loading...</Text>;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
