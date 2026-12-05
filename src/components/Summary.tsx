import { StyleSheet, Text, View } from "react-native";

import { STATUSES, STATUS_COLORS, type Status } from "../constants/statuses";

import type { JobApplication } from "../types/application";

interface Props {
  applications: JobApplication[];
}

export default function Summary({ applications }: Props) {
  const counts: Record<Status, number> = {
    Applied: 0,
    Interview: 0,
    Offer: 0,
    Rejected: 0,
  };

  applications.forEach((application) => {
    counts[application.status] += 1;
  });

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Application Overview</Text>

      <View style={styles.totalCard}>
        <Text style={styles.totalNumber}>{applications.length}</Text>

        <Text style={styles.totalLabel}>Total Applications</Text>
      </View>

      <View style={styles.grid}>
        {STATUSES.map((status) => {
          const colors = STATUS_COLORS[status];

          return (
            <View
              key={status}
              style={[
                styles.statusCard,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.statusName, { color: colors.text }]}>
                {status}
              </Text>

              <Text style={[styles.count, { color: colors.text }]}>
                {counts[status]}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 22,
  },

  heading: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 14,
  },

  totalCard: {
    backgroundColor: "#1E3A8A",
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
  },

  totalNumber: {
    fontSize: 35,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  totalLabel: {
    color: "#DBEAFE",
    marginTop: 4,
    fontSize: 14,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  statusCard: {
    width: "48%",
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
  },

  statusName: {
    fontWeight: "700",
    fontSize: 13,
  },

  count: {
    fontSize: 25,
    fontWeight: "900",
    marginTop: 7,
  },
});
