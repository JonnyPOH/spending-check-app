import * as DocumentPicker from "expo-document-picker";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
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
import { analyse, analyseFromBank, getConnectUrl } from "../api";

WebBrowser.maybeCompleteAuthSession();

export default function HomeScreen({ navigation }) {
  const [file, setFile]       = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingBank, setLoadingBank] = useState(false);

  async function pickFile() {
    const result = await DocumentPicker.getDocumentAsync({ type: "text/csv" });
    if (!result.canceled) setFile(result.assets[0]);
  }

  async function runCsv() {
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

  async function connectBank() {
    setLoadingBank(true);
    try {
      const { url } = await getConnectUrl();
      const redirectUri = Linking.createURL("callback"); // spendingcheck://callback

      const result = await WebBrowser.openAuthSessionAsync(url, redirectUri);

      if (result.type !== "success") return; // user cancelled

      const { queryParams } = Linking.parse(result.url);
      const code = queryParams?.code;
      if (!code) throw new Error("No auth code returned from bank");

      const data = await analyseFromBank(code);
      navigation.navigate("Results", { data });
    } catch (e) {
      Alert.alert("Bank connection error", e.message);
    } finally {
      setLoadingBank(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>💷 Spending Check</Text>
      <Text style={styles.subtitle}>Connect your bank or upload a CSV</Text>

      {/* Connect bank button */}
      <TouchableOpacity
        style={[styles.bankButton, loadingBank && styles.disabled]}
        onPress={connectBank}
        disabled={loadingBank || loading}
      >
        {loadingBank ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Text style={styles.bankButtonTitle}>Connect Bank</Text>
            <Text style={styles.bankButtonSub}>Lloyds, Barclays, HSBC and more</Text>
          </>
        )}
      </TouchableOpacity>

      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>or upload CSV</Text>
        <View style={styles.dividerLine} />
      </View>

      {/* CSV upload */}
      <TouchableOpacity style={styles.pickButton} onPress={pickFile}>
        <Text style={styles.pickButtonText}>
          {file ? `✓ ${file.name}` : "Select CSV"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.analyseButton, (!file || loading) && styles.disabled]}
        onPress={runCsv}
        disabled={!file || loading || loadingBank}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.analyseButtonText}>Analyse CSV</Text>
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
  title:    { fontSize: 32, fontWeight: "700", marginBottom: 8 },
  subtitle: { fontSize: 16, color: "#666", marginBottom: 32, textAlign: "center" },

  bankButton: {
    width: "100%",
    padding: 20,
    borderRadius: 12,
    backgroundColor: "#4f46e5",
    alignItems: "center",
    marginBottom: 24,
  },
  bankButtonTitle: { color: "#fff", fontSize: 17, fontWeight: "700" },
  bankButtonSub:   { color: "#c7d2fe", fontSize: 13, marginTop: 4 },

  divider:     { flexDirection: "row", alignItems: "center", width: "100%", marginBottom: 24 },
  dividerLine: { flex: 1, height: 1, backgroundColor: "#e5e7eb" },
  dividerText: { marginHorizontal: 12, fontSize: 13, color: "#9ca3af" },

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
    backgroundColor: "#6366f1",
    alignItems: "center",
  },
  analyseButtonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  disabled: { opacity: 0.4 },
});
