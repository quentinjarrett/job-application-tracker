import { Pressable, StyleSheet, Text, View } from "react-native";

import type { JobApplication } from "../types/application";

import StatusBadge from "./StatusBadge";

interface Props {
  application: JobApplication;
  onPress: () => void;
}

export default function ApplicationCard({ application, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        `${application.company}, ${application.jobTitle}, ` +
        `${application.status}. Open to edit.`
      }
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.topRow}>
        <View style={styles.titleContainer}>
          <Text style={styles.company}>{application.company}</Text>

          <Text style={styles.jobTitle}>{application.jobTitle}</Text>
        </View>

        <StatusBadge status={application.status} />
      </View>

      <View style={styles.bottomRow}>
        <Text style={styles.detail}>{application.location}</Text>

        <Text style={styles.date}>Applied: {application.dateApplied}</Text>
      </View>

      <Text style={styles.editHint}>Tap to view or edit →</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    marginBottom: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    elevation: 2,
  },

  pressed: {
    opacity: 0.8,
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },

  titleContainer: {
    flex: 1,
  },

  company: {
    fontSize: 17,
    fontWeight: "800",
    color: "#111827",
  },

  jobTitle: {
    fontSize: 14,
    color: "#4B5563",
    marginTop: 5,
  },

  bottomRow: {
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },

  detail: {
    color: "#6B7280",
    fontSize: 12,
  },

  date: {
    color: "#374151",
    fontSize: 12,
    fontWeight: "600",
  },

  editHint: {
    color: "#2563EB",
    fontSize: 12,
    marginTop: 14,
    fontWeight: "600",
  },
});
