import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native"
import { READING_URL, openExternalLink } from "../lib/mobile-links"
import { readingResources } from "../lib/reading-resources"

export default function BooksScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Mental Health Reading Library</Text>
      <Text style={styles.subtitle}>Explore free educational resources and verified book recommendations. Books may require purchase; this app does not provide their full text.</Text>
      {readingResources.map((item) => (
        <View key={item.id} style={styles.bookCard}>
          <Text style={styles.bookTitle}>{item.title}</Text>
          <Text style={styles.bookAuthor}>{item.author}</Text>
          <Text style={styles.bookDescription}>{item.description}</Text>
          <TouchableOpacity accessibilityRole="button" onPress={() => openExternalLink(item.link)}>
            <Text style={styles.link}>{item.kind === "guide" ? "Read free on official site" : "Visit official author / publisher"}</Text>
          </TouchableOpacity>
        </View>
      ))}
      <TouchableOpacity accessibilityRole="button" onPress={() => openExternalLink(READING_URL)}><Text style={styles.link}>Open MindCare reading library</Text></TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: "#F9FAFB", padding: 16 },
  header: { fontSize: 28, fontWeight: "bold", color: "#111827", marginBottom: 8 },
  subtitle: { fontSize: 16, lineHeight: 24, color: "#6B7280", marginBottom: 24 },
  bookCard: { backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 12 },
  bookTitle: { fontSize: 18, fontWeight: "600", color: "#111827", marginBottom: 4 },
  bookAuthor: { fontSize: 14, color: "#6B7280", marginBottom: 4 },
  bookDescription: { fontSize: 14, lineHeight: 21, color: "#6B7280", marginBottom: 10 },
  link: { color: "#7C3AED", textDecorationLine: "underline", fontSize: 15, fontWeight: "600", marginTop: 4 },
})
