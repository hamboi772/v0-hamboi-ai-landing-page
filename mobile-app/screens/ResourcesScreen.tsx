import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native"
import { emergencyContacts, supportContacts, RESOURCES_URL, openExternalLink, openPhone } from "../lib/mobile-links"

const resources = [...emergencyContacts, ...supportContacts]

export default function ResourcesScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mental Health Resources</Text>
        <Text style={styles.headerSubtitle}>Published Nigerian contacts; availability may change. Outside Nigeria, use local emergency services.</Text>
      </View>

      {resources.map((resource, idx) => (
        <View key={idx} style={styles.resourceCard}>
          <Text style={styles.resourceName}>{resource.name}</Text>
          <Text style={styles.resourceHours}>{resource.hours}</Text>
          <TouchableOpacity style={styles.callButton} accessibilityRole="button" onPress={() => openPhone(resource.phone)}>
            <Text style={styles.callButtonText}>📞 Call {resource.phone}</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" onPress={() => openExternalLink(resource.source)}>
            <Text style={{ color: "#7C3AED", textDecorationLine: "underline", marginTop: 12 }}>Published contact details</Text>
          </TouchableOpacity>
        </View>
      ))}

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>When to Call:</Text>
        <Text style={styles.infoText}>
          • Feeling suicidal or having thoughts of self-harm{"\n"}• Experiencing a mental health crisis{"\n"}• Need
          immediate emotional support{"\n"}• Concerned about someone else
        </Text>
      </View>

      <View style={styles.disclaimer}>
        <Text style={styles.disclaimerText}>
          If you're in immediate danger, contact local emergency services or go to the nearest emergency department. Hamboi cannot contact help for you.
        </Text>
      </View>
      <TouchableOpacity accessibilityRole="button" style={styles.resourceCard} onPress={() => openExternalLink(RESOURCES_URL)}><Text style={{ color: "#7C3AED", textDecorationLine: "underline" }}>View more resources on HamboiMindCare.com</Text></TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    padding: 24,
    backgroundColor: "#F3F4F6",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#6B7280",
  },
  resourceCard: {
    margin: 16,
    padding: 20,
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  resourceName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 8,
  },
  resourceHours: {
    fontSize: 14,
    color: "#10B981",
    fontWeight: "600",
    marginBottom: 12,
  },
  callButton: {
    backgroundColor: "#8B5CF6",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  callButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  infoBox: {
    margin: 16,
    padding: 16,
    backgroundColor: "#DBEAFE",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#60A5FA",
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: "#1F2937",
    lineHeight: 20,
  },
  disclaimer: {
    margin: 16,
    padding: 16,
    backgroundColor: "#FEF3C7",
    borderRadius: 12,
  },
  disclaimerText: {
    fontSize: 12,
    color: "#92400E",
    textAlign: "center",
  },
})
