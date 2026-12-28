import { Alert, Text, StyleSheet, ScrollView, TouchableOpacity, Share } from "react-native"
import { SITE_URL } from "../lib/mobile-links"

export default function ReferralScreen() {
  const shareWebsite = async () => {
    try {
      await Share.share({ message: "Explore Hamboi MindCare's mental health information and support resources: " + SITE_URL })
    } catch {
      Alert.alert("Could not share", "You can copy the public website address: " + SITE_URL)
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Share Hamboi MindCare</Text>
      <Text style={styles.subtitle}>Share the public website with friends. This native prototype does not generate referral codes or track referrals.</Text>
      <Text selectable style={styles.address}>{SITE_URL}</Text>
      <TouchableOpacity accessibilityRole="button" style={styles.shareButton} onPress={shareWebsite}>
        <Text style={styles.shareButtonText}>Share website</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: "#F9FAFB", padding: 16 },
  header: { fontSize: 28, fontWeight: "bold", color: "#111827", marginBottom: 12 },
  subtitle: { fontSize: 16, color: "#6B7280", lineHeight: 24, marginBottom: 20 },
  address: { color: "#7C3AED", fontSize: 16, marginBottom: 20 },
  shareButton: { backgroundColor: "#8B5CF6", borderRadius: 12, padding: 16, alignItems: "center" },
  shareButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
})
