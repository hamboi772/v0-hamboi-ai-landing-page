import { StyleSheet, Text, ScrollView, TouchableOpacity } from "react-native"
import { SITE_URL, WELLNESS_URL, RESOURCES_URL, PRIVACY_URL, openExternalLink, openPhone } from "./lib/mobile-links"

export default function App() {
  const openWebsite = () => {
    void openExternalLink(SITE_URL)
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Hamboi MindCare</Text>
      <Text style={styles.subtitle}>Your Mental Wellness Companion</Text>
      <TouchableOpacity accessibilityRole="button" style={styles.button} onPress={openWebsite}>
        <Text style={styles.buttonText}>Open App</Text>
      </TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" style={styles.secondary} onPress={() => openExternalLink(WELLNESS_URL)}>
        <Text style={styles.secondaryText}>Open wellness tools (sign in)</Text>
      </TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" style={styles.secondary} onPress={() => openExternalLink(RESOURCES_URL)}>
        <Text style={styles.secondaryText}>Urgent help and resources</Text>
      </TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" style={styles.secondary} onPress={() => openExternalLink(PRIVACY_URL)}>
        <Text style={styles.secondaryText}>Privacy information</Text>
      </TouchableOpacity>
      <Text style={styles.notice}>Hamboi is not an emergency service. In immediate danger, contact local emergency services or go to the nearest emergency department.</Text>
      <TouchableOpacity accessibilityRole="button" onPress={() => openPhone("112")} style={styles.secondary}><Text style={styles.secondaryText}>Nigeria emergency: 112</Text></TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" onPress={() => openPhone("767")} style={styles.secondary}><Text style={styles.secondaryText}>Lagos emergency: 767</Text></TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#7C3AED",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: "#ffffff",
    marginBottom: 40,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#ffffff",
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 25,
  },
  secondary: { paddingVertical: 10, marginTop: 8 },
  secondaryText: { color: "#fff", fontWeight: "600", textDecorationLine: "underline", textAlign: "center" },
  notice: { color: "#fff", fontSize: 13, textAlign: "center", marginTop: 16, lineHeight: 20 },
  buttonText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#7C3AED",
  },
})
