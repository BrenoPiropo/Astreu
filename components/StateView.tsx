import { MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { theme } from "../constants/Theme";

type Props = {
  title: string;
  description: string;
  loading?: boolean;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  actionLabel?: string;
  onAction?: () => void;
};

export function StateView({ title, description, loading, icon = "telescope", actionLabel, onAction }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.iconBox}>
        {loading ? <ActivityIndicator color={theme.colors.primary} /> : <MaterialCommunityIcons name={icon} size={28} color={theme.colors.primary} />}
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {actionLabel && onAction ? (
        <TouchableOpacity style={styles.action} onPress={onAction} activeOpacity={0.8}>
          <Text style={styles.actionText}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, minHeight: 280, justifyContent: "center", alignItems: "center", padding: 32 },
  iconBox: { width: 54, height: 54, borderRadius: 18, backgroundColor: theme.colors.primarySoft, alignItems: "center", justifyContent: "center", marginBottom: 18 },
  title: { color: theme.colors.text, fontSize: 18, fontWeight: "700", textAlign: "center" },
  description: { color: theme.colors.textMuted, fontSize: 14, lineHeight: 21, textAlign: "center", maxWidth: 360, marginTop: 7 },
  action: { marginTop: 18, backgroundColor: theme.colors.primary, paddingHorizontal: 20, paddingVertical: 12, borderRadius: theme.radius.pill },
  actionText: { color: theme.colors.background, fontWeight: "800", fontSize: 13 },
});
