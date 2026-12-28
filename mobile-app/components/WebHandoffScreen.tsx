import { Text, View, ScrollView, StyleSheet, TouchableOpacity } from "react-native"
import { WELLNESS_URL, PRIVACY_URL, openExternalLink } from "../lib/mobile-links"

export default function WebHandoffScreen({ title, description }: { title: string; description: string }) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.card}>
        <Text style={styles.description}>{description}</Text>
        <Text style={styles.description}>These tools save data to your account and require sign-in. This native prototype has no account session, so it does not collect or send entries.</Text>
        <TouchableOpacity accessibilityRole="button" style={styles.button} onPress={() => openExternalLink(WELLNESS_URL)}>
          <Text style={styles.buttonText}>Open Hamboi wellness tools</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" onPress={() => openExternalLink(PRIVACY_URL)}><Text style={styles.link}>Read privacy information</Text></TouchableOpacity>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: "#F9FAFB", padding: 16 },
  title: { fontSize: 24, fontWeight: "bold", color: "#111827", marginBottom: 24 },
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 20 },
  description: { color: "#4B5563", fontSize: 16, lineHeight: 24, marginBottom: 16 },
  button: { backgroundColor: "#8B5CF6", borderRadius: 12, padding: 16, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  link: { color: "#7C3AED", textAlign: "center", textDecorationLine: "underline", marginTop: 16 },
})
