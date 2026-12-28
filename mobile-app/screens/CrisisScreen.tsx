import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native"
import { emergencyContacts, supportContacts, RESOURCES_URL, openExternalLink, openPhone } from "../lib/mobile-links"

export default function CrisisScreen() {

  return (
    <ScrollView style={styles.container}>
      <View style={styles.urgentBanner}>
        <Text style={styles.urgentIcon}>🚨</Text>
        <Text style={styles.urgentTitle}>You Are Not Alone</Text>
        <Text style={styles.urgentText}>
          If you or someone else is in immediate danger, contact local emergency services or go to the nearest emergency department. Tell a trusted adult or someone nearby now. Hamboi cannot contact help for you.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Emergency Help in Nigeria</Text>
        {emergencyContacts.map((contact, idx) => (
          <TouchableOpacity key={idx} style={styles.emergencyButton} accessibilityRole="button" onPress={() => openPhone(contact.phone)}>
            <Text style={styles.emergencyName}>{contact.name}</Text>
            <Text style={styles.emergencyPhone}>📞 {contact.phone} · {contact.hours}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Non-emergency mental health support</Text>
        <Text style={styles.copingText}>Nigeria-specific contacts; confirm availability with the provider. Outside Nigeria, use services for your location.</Text>
        {supportContacts.map((contact) => (
          <View key={contact.phone} style={styles.copingCard}>
            <Text style={styles.copingTitle}>{contact.name}</Text>
            <Text style={styles.copingText}>{contact.hours}</Text>
            <TouchableOpacity accessibilityRole="button" onPress={() => openPhone(contact.phone)}><Text style={{ color: "#7C3AED", fontWeight: "bold", marginTop: 8 }}>Call {contact.phone}</Text></TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" onPress={() => openExternalLink(contact.source)}><Text style={{ color: "#7C3AED", textDecorationLine: "underline", marginTop: 6 }}>Published contact details</Text></TouchableOpacity>
          </View>
        ))}
        <TouchableOpacity accessibilityRole="button" onPress={() => openExternalLink(RESOURCES_URL)}><Text style={{ color: "#7C3AED", textDecorationLine: "underline" }}>More support resources</Text></TouchableOpacity>
      </View>

      <View style={styles.copingSection}>
        <Text style={styles.sectionTitle}>While waiting for help</Text>
        <View style={styles.copingCard}>
          <Text style={styles.copingTitle}>Grounding Technique (5-4-3-2-1)</Text>
          <Text style={styles.copingText}>
            • Name 5 things you can see{"\n"}• Name 4 things you can touch{"\n"}• Name 3 things you can hear{"\n"}• Name
            2 things you can smell{"\n"}• Name 1 thing you can taste
          </Text>
        </View>

        <View style={styles.copingCard}>
          <Text style={styles.copingTitle}>Breathing Exercise</Text>
          <Text style={styles.copingText}>
            Breathe in slowly for 4 counts{"\n"}
            Hold for 4 counts{"\n"}
            Breathe out slowly for 4 counts{"\n"}
            Repeat until you feel calmer
          </Text>
        </View>
      </View>

      <View style={styles.reminderBox}>
        <Text style={styles.reminderText}>
          You matter. These exercises are optional and do not replace immediate help. Stay with a trusted person if you can.
        </Text>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  urgentBanner: {
    backgroundColor: "#DC2626",
    padding: 24,
    alignItems: "center",
  },
  urgentIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  urgentTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 12,
  },
  urgentText: {
    fontSize: 16,
    color: "#fff",
    textAlign: "center",
    lineHeight: 24,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 16,
  },
  emergencyButton: {
    backgroundColor: "#DC2626",
    padding: 20,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: "center",
  },
  emergencyName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 8,
  },
  emergencyPhone: {
    fontSize: 16,
    color: "#fff",
  },
  copingSection: {
    padding: 16,
    backgroundColor: "#F9FAFB",
  },
  copingCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  copingTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 8,
  },
  copingText: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
  },
  reminderBox: {
    margin: 16,
    padding: 20,
    backgroundColor: "#DBEAFE",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#60A5FA",
  },
  reminderText: {
    fontSize: 16,
    color: "#1F2937",
    textAlign: "center",
    lineHeight: 24,
    fontWeight: "600",
  },
})
