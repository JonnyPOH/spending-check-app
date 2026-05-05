import React, { useState } from "react";
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { LineChart } from "react-native-gifted-charts";

const W = Dimensions.get("window").width - 48;

const COLOURS = [
  "#4f46e5", "#7c3aed", "#db2777", "#ea580c",
  "#ca8a04", "#16a34a", "#0891b2", "#9333ea", "#64748b",
];

export default function ResultsScreen({ route }) {
  const { data } = route.params;
  const { period_year, period_month, insights, spend_by_category,
          monthly_net, monthly_net_ex_savings,
          quarterly_net, quarterly_net_ex_savings,
          broad_summary } = data;
  const [activeTab, setActiveTab] = useState("charts");
  const [hideSavings, setHideSavings] = useState(true);

  const activeMonthly  = hideSavings ? monthly_net_ex_savings  : monthly_net;
  const activeQuarterly = hideSavings ? quarterly_net_ex_savings : quarterly_net;
  const activeBroad    = hideSavings
    ? broad_summary.filter(r => r.broad?.toLowerCase() !== "savings")
    : broad_summary;

  // Build line chart data — gifted-charts needs value + optional label
  function toLineData(rows) {
    return rows.map((r, i) => ({
      value: Math.round(r.net_amount),
      label: i % 2 === 0 ? r.period : "",   // every other label to avoid overlap
      dataPointColor: r.net_amount >= 0 ? "#16a34a" : "#dc2626",
    }));
  }

  const monthlyLineData   = toLineData(activeMonthly);
  const quarterlyLineData = toLineData(activeQuarterly);

  const minNet = Math.min(...activeMonthly.map(r => r.net_amount), 0);
  const maxNet = Math.max(...activeMonthly.map(r => r.net_amount), 0);
  const absMax = Math.max(Math.abs(minNet), Math.abs(maxNet));
  const step   = Math.ceil(absMax / 4 / 500) * 500 || 500;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.period}>
        {period_year} · {String(period_month).padStart(2, "0")}
      </Text>

      <View style={styles.tabRow}>
        <View style={styles.tabs}>
          {["charts", "insights"].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity
          style={[styles.pill, hideSavings && styles.pillActive]}
          onPress={() => setHideSavings(v => !v)}
        >
          <Text style={[styles.pillText, hideSavings && styles.pillTextActive]}>
            {hideSavings ? "Excl. savings" : "Incl. savings"}
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === "charts" && (
        <>
          {/* Net by month */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Net by month</Text>
            <LineChart
              data={monthlyLineData}
              width={W}
              height={180}
              stepValue={step}
              noOfSections={4}
              noOfSectionsBelowXAxis={minNet < 0 ? 4 : 0}
              negativeStepValue={step}
              color="#4f46e5"
              thickness={2}
              xAxisLabelTextStyle={styles.axisText}
              yAxisTextStyle={styles.axisText}
              yAxisLabelPrefix="£"
              hideRules
              curved
              isAnimated
              showReferenceLine1
              referenceLine1Position={0}
              referenceLine1Config={{ color: "#e5e7eb", thickness: 1 }}
            />
          </View>

          {/* Net by quarter */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Net by quarter</Text>
            <LineChart
              data={quarterlyLineData}
              width={W}
              height={160}
              stepValue={step * 2}
              noOfSections={4}
              noOfSectionsBelowXAxis={activeQuarterly.some(r => r.net_amount < 0) ? 4 : 0}
              negativeStepValue={step * 2}
              color="#7c3aed"
              thickness={2}
              xAxisLabelTextStyle={styles.axisText}
              yAxisTextStyle={styles.axisText}
              yAxisLabelPrefix="£"
              hideRules
              curved
              isAnimated
              showReferenceLine1
              referenceLine1Position={0}
              referenceLine1Config={{ color: "#e5e7eb", thickness: 1 }}
            />
          </View>

          {/* Broad category table */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>By broad category</Text>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableCellWide, styles.tableHeaderText]}>Category</Text>
              <Text style={[styles.tableCell, styles.tableHeaderText]}>Total</Text>
              <Text style={[styles.tableCell, styles.tableHeaderText]}>Avg/mo</Text>
            </View>
            {activeBroad.map((row, i) => (
              <View key={i} style={[styles.tableRow, i % 2 === 0 && styles.tableRowAlt]}>
                <View style={[styles.tableCellWide, styles.rowLabel]}>
                  <View style={[styles.dot, { backgroundColor: COLOURS[i % COLOURS.length] }]} />
                  <Text style={styles.tableCellText} numberOfLines={1}>{row.broad}</Text>
                </View>
                <Text style={[styles.tableCell, row.total_amount < 0 ? styles.negative : styles.positive]}>
                  £{Math.abs(Math.round(row.total_amount)).toLocaleString()}
                </Text>
                <Text style={[styles.tableCell, row.avg_per_month < 0 ? styles.negative : styles.positive]}>
                  £{Math.abs(Math.round(row.avg_per_month)).toLocaleString()}
                </Text>
              </View>
            ))}
          </View>
        </>
      )}

      {activeTab === "insights" && (
        <>
          {insights.map((insight, i) => (
            <View key={i} style={styles.insightCard}>
              <View style={styles.insightHeader}>
                <View style={[styles.insightBadge, badgeColour(insight.insight_type)]}>
                  <Text style={styles.insightBadgeText}>{badgeLabel(insight.insight_type)}</Text>
                </View>
                <Text style={styles.confidence}>{Math.round(insight.confidence * 100)}% confidence</Text>
              </View>
              <Text style={styles.headline}>{insight.headline}</Text>
              {insight.detail && <Text style={styles.detail}>{insight.detail}</Text>}
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}

function badgeLabel(type) {
  return { monthly_summary: "Summary", category_alert: "Category", recurring_alert: "Recurring", dormant_alert: "Dormant" }[type] ?? type;
}

function badgeColour(type) {
  return {
    monthly_summary: { backgroundColor: "#e0e7ff" },
    category_alert:  { backgroundColor: "#fce7f3" },
    recurring_alert: { backgroundColor: "#fef3c7" },
    dormant_alert:   { backgroundColor: "#dcfce7" },
  }[type] ?? { backgroundColor: "#f3f4f6" };
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9f9f9" },
  content:   { padding: 24, paddingBottom: 48 },
  period:    { fontSize: 22, fontWeight: "700", color: "#111", marginBottom: 16 },

  tabRow:      { flexDirection: "row", alignItems: "center", marginBottom: 16, gap: 8 },
  tabs:        { flex: 1, flexDirection: "row", backgroundColor: "#e5e7eb", borderRadius: 8, padding: 3 },
  tab:         { flex: 1, paddingVertical: 8, borderRadius: 6, alignItems: "center" },
  tabActive:   { backgroundColor: "#fff", shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  tabText:     { fontSize: 14, fontWeight: "600", color: "#6b7280" },
  tabTextActive: { color: "#111" },

  card:      { backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 16, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 14, fontWeight: "600", color: "#444", marginBottom: 12 },
  pill:         { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, borderWidth: 1, borderColor: "#d1d5db", backgroundColor: "#f3f4f6" },
  pillActive:   { borderColor: "#4f46e5", backgroundColor: "#e0e7ff" },
  pillText:     { fontSize: 11, fontWeight: "600", color: "#6b7280" },
  pillTextActive: { color: "#4f46e5" },
  axisText:  { fontSize: 10, color: "#9ca3af" },

  tableHeader:     { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#e5e7eb", paddingBottom: 8, marginBottom: 4 },
  tableHeaderText: { fontSize: 12, fontWeight: "600", color: "#6b7280" },
  tableRow:        { flexDirection: "row", alignItems: "center", paddingVertical: 8 },
  tableRowAlt:     { backgroundColor: "#f9fafb", borderRadius: 4 },
  tableCell:       { flex: 1, fontSize: 13, color: "#374151", textAlign: "right", paddingRight: 4 },
  tableCellWide:   { flex: 2 },
  rowLabel:        { flexDirection: "row", alignItems: "center", gap: 6 },
  tableCellText:   { fontSize: 13, color: "#374151", flex: 1 },
  dot:             { width: 8, height: 8, borderRadius: 4 },
  positive:        { color: "#16a34a" },
  negative:        { color: "#dc2626" },

  insightCard:      { backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 12, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  insightHeader:    { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  insightBadge:     { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  insightBadgeText: { fontSize: 11, fontWeight: "600", color: "#374151" },
  confidence:       { fontSize: 12, color: "#9ca3af" },
  headline:         { fontSize: 15, fontWeight: "600", color: "#111", marginBottom: 6 },
  detail:           { fontSize: 14, color: "#555", lineHeight: 20 },
});
