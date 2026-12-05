import { StyleSheet, Text, View } from "react-native";

import { STATUS_COLORS, type Status } from "../constants/statuses";

interface Props {
  status: Status;
}

export default function StatusBadge({ status }: Props) {
  const colors = STATUS_COLORS[status];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: colors.background,
          borderColor: colors.border,
        },
      ]}
      accessibilityLabel={`Status: ${status}`}
    >
      <Text style={[styles.text, { color: colors.text }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  text: {
    fontSize: 12,
    fontWeight: "700",
  },
});
