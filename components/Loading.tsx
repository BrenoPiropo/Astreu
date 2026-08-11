import { StyleSheet, View } from "react-native";
import { StateView } from "./StateView";

export const Loading = () => (
  <View style={styles.center}>
    <StateView loading title="Preparando sua exploração" description="Buscando os dados mais recentes do universo…" />
  </View>
);

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#05070A",
  },
});
