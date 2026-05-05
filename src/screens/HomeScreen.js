import * as DocumentPicker from "expo-document-picker";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { analyse } from "../api";

export default function HomeScreen({ navigation }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  async function pickFile() {
    const result = await DocumentPicker.getDocumentAsync({ type: "text/csv" });
    if (!result.canceled) setFile(result.assets[0]);
  }

  async function run() {
    if (!file) return Alert.alert("No file", "Please select a CSV first.");
    setLoading(true);
    try {
      const data = await analyse(file.uri, file.name);
      navigation.navigate("Results", { data });
    } catch (e) {
      Alert.alert("Error", e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>💷 Spending Check</Text>
      <Text style={styles.subtitle}>Upload your bank CSV to get insights</Text>

      <TouchableOpacity style={styles.pickButton} onPress={pickFile}>
        <Text style={styles.pickButtonText}>
          {file ? `✓ ${file.name}` : "Select CSV"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.analyseButton, !file && styles.disabled]}
        onPress={run}
        disabled={!file || loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.analyseButtonText}>Analyse</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#f9f9f9",
  },
  title: { fontSize: 32, fontWeight: "700", marginBottom: 8 },
  subtitle: { fontSize: 16, color: "#666", marginBottom: 48, textAlign: "center" },
  pickButton: {
    width: "100%",
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#4f46e5",
    borderStyle: "dashed",
    alignItems: "center",
    marginBottom: 16,
  },
  pickButtonText: { color: "#4f46e5", fontSize: 16, fontWeight: "600" },
  analyseButton: {
    width: "100%",
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#4f46e5",
    alignItems: "center",
  },
  analyseButtonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  disabled: { opacity: 0.4 },
});
