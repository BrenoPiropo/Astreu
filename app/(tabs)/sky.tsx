import { MaterialCommunityIcons } from "@expo/vector-icons"; // Importado para o ícone
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Constellation, getConstellationsData } from "../../services/astronomy";
import { theme } from "../../constants/Theme";

export default function SkyScreen() {
  const constellations = getConstellationsData();
  const PAGE_SIZE = 12;
  const [selectedConst, setSelectedConst] = useState<Constellation | null>(
    null,
  );
  const [infoVisible, setInfoVisible] = useState(false); // Estado para o modal de info
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const columns = width >= 900 ? 3 : width >= 620 ? 2 : 1;
  const filteredConstellations = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("pt-BR");
    if (!query) return constellations;
    return constellations.filter((item) =>
      [item.name, item.latinName, item.abbreviation].some((value) =>
        value?.toLocaleLowerCase("pt-BR").includes(query),
      ),
    );
  }, [constellations, search]);
  const totalPages = Math.max(1, Math.ceil(filteredConstellations.length / PAGE_SIZE));
  const visibleConstellations = filteredConstellations.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const updateSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleSeeMore = () => {
    if (selectedConst) {
      const id = selectedConst.id;
      setSelectedConst(null);
      router.push({
        pathname: "/constellation/[id]",
        params: { id },
      });
    }
  };

  return (
    <View style={[styles.mainContainer, { paddingTop: insets.top + 10 }]}>
      <View style={styles.container}>
        {/* HEADER COM BOTÃO DE INFO */}
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>MAPA CELESTE</Text>
            <Text style={styles.title}>O Céu</Text>
            <Text style={styles.subtitle}>
              Catálogo oficial com 88 constelações
            </Text>
          </View>
          <TouchableOpacity
            style={styles.infoButton}
            onPress={() => setInfoVisible(true)}
          >
            <MaterialCommunityIcons
              name="information-outline"
              size={26}
              color="#4CC9F0"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.searchBox}>
          <MaterialCommunityIcons name="magnify" size={21} color={theme.colors.textSubtle} />
          <TextInput
            value={search}
            onChangeText={updateSearch}
            placeholder="Buscar por nome ou sigla…"
            placeholderTextColor={theme.colors.textSubtle}
            style={styles.searchInput}
            autoCapitalize="none"
            returnKeyType="search"
          />
          {search ? (
            <TouchableOpacity onPress={() => updateSearch("")} accessibilityLabel="Limpar busca">
              <MaterialCommunityIcons name="close-circle" size={20} color={theme.colors.textSubtle} />
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.catalogMeta}>
          <Text style={styles.catalogCount}>{filteredConstellations.length} constelações</Text>
          <Text style={styles.pageIndicator}>Página {page} de {totalPages}</Text>
        </View>

        <FlatList
          key={`sky-${columns}`}
          data={visibleConstellations}
          numColumns={columns}
          columnWrapperStyle={columns > 1 ? styles.columnWrapper : undefined}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
          ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyTitle}>Nenhuma constelação encontrada</Text><Text style={styles.emptyText}>Tente outro nome, termo latino ou sigla.</Text></View>}
          ListFooterComponent={filteredConstellations.length ? (
            <View style={styles.pagination}>
              <TouchableOpacity disabled={page === 1} onPress={() => setPage((current) => Math.max(1, current - 1))} style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}>
                <MaterialCommunityIcons name="chevron-left" size={20} color={page === 1 ? theme.colors.textSubtle : theme.colors.primary} />
                <Text style={[styles.pageButtonText, page === 1 && styles.pageButtonTextDisabled]}>Anterior</Text>
              </TouchableOpacity>
              <TouchableOpacity disabled={page === totalPages} onPress={() => setPage((current) => Math.min(totalPages, current + 1))} style={[styles.pageButton, page === totalPages && styles.pageButtonDisabled]}>
                <Text style={[styles.pageButtonText, page === totalPages && styles.pageButtonTextDisabled]}>Próxima</Text>
                <MaterialCommunityIcons name="chevron-right" size={20} color={page === totalPages ? theme.colors.textSubtle : theme.colors.primary} />
              </TouchableOpacity>
            </View>
          ) : null}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.card, columns > 1 && styles.cardGrid]}
              onPress={() => setSelectedConst(item)}
            >
              <View style={styles.cardInfo}>
                <View style={styles.cardIcon}><MaterialCommunityIcons name="star-four-points" size={17} color={theme.colors.discovery} /></View>
                <Text style={styles.cardName}>{item.name}</Text>
                <Text style={styles.cardDesc} numberOfLines={2}>
                  {item.description}
                </Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color={theme.colors.primary} />
            </TouchableOpacity>
          )}
        />

        {/* Modal de Info da Tela (O que a tela faz) */}
        <Modal visible={infoVisible} transparent animationType="fade">
          <View style={styles.infoModalOverlay}>
            <View style={styles.infoModalContent}>
              <View style={styles.infoModalHeader}>
                <MaterialCommunityIcons
                  name="star-shooting"
                  size={30}
                  color="#4CC9F0"
                />
                <Text style={styles.infoModalTitle}>Exploração Estelar</Text>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.infoModalText}>
                  Esta tela é o seu guia para o céu noturno. Aqui você encontra
                  um catálogo das
                  <Text style={styles.highlight}> Constelações</Text> mais
                  famosas e visíveis.
                </Text>

                <Text style={styles.sectionTitle}>Como usar</Text>
                <Text style={styles.infoModalText}>
                  • Toque em uma constelação para abrir um{" "}
                  <Text style={styles.highlight}>resumo rápido</Text> e ver sua
                  representação visual.{"\n"}• Dentro do resumo, clique em "Ver
                  História Completa" para mergulhar na{" "}
                  <Text style={styles.highlight}>
                    mitologia e dados astronômicos
                  </Text>{" "}
                  detalhados de cada conjunto de estrelas.
                </Text>
              </ScrollView>

              <TouchableOpacity
                style={styles.infoCloseButton}
                onPress={() => setInfoVisible(false)}
              >
                <Text style={styles.infoCloseButtonText}>ENTENDI</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Modal de Detalhes Rápidos (Existente) */}
        <Modal
          visible={!!selectedConst}
          animationType="slide"
          transparent={true}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {selectedConst?.imageUrl ? (
                <Image source={selectedConst.imageUrl} style={styles.modalImage} />
              ) : (
                <View style={styles.modalPlaceholder}>
                  <MaterialCommunityIcons name="star-four-points" size={48} color={theme.colors.discovery} />
                  <Text style={styles.modalAbbreviation}>{selectedConst?.abbreviation}</Text>
                </View>
              )}
              <View style={styles.modalPadding}>
                <Text style={styles.modalTitle}>{selectedConst?.name}</Text>
                <Text style={styles.modalSub}>
                  {selectedConst?.description}
                </Text>
                <View style={styles.divider} />
                <Text style={styles.summaryLabel}>RESUMO HISTÓRICO</Text>
                <Text style={styles.summaryText} numberOfLines={3}>
                  {selectedConst?.history}
                </Text>
                <TouchableOpacity
                  style={styles.btnAction}
                  onPress={handleSeeMore}
                >
                  <Text style={styles.btnActionText}>
                    VER HISTÓRIA COMPLETA
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.btnClose}
                  onPress={() => setSelectedConst(null)}
                >
                  <Text style={styles.btnCloseText}>Fechar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: theme.colors.background },
  container: { flex: 1, width: "100%", maxWidth: theme.layout.contentMaxWidth, alignSelf: "center", paddingHorizontal: 20 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 18,
  },
  eyebrow: { color: theme.colors.primary, fontSize: 10, fontWeight: "800", letterSpacing: 2, marginBottom: 4 },
  title: { color: theme.colors.text, fontSize: 32, fontWeight: "800", letterSpacing: -0.8 },
  subtitle: { color: theme.colors.textMuted, fontSize: 15, marginTop: 3 },
  infoButton: {
    padding: 8,
    backgroundColor: theme.colors.primarySoft,
    borderRadius: 14,
    marginTop: 5,
  },
  card: {
    backgroundColor: theme.colors.surface,
    padding: 18,
    borderRadius: theme.radius.md,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.colors.border,
    minHeight: 92,
  },
  searchBox: { height: 50, flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: theme.colors.surface, borderRadius: theme.radius.md, borderWidth: 1, borderColor: theme.colors.border, paddingHorizontal: 15, marginBottom: 12 },
  searchInput: { flex: 1, color: theme.colors.text, fontSize: 15, paddingVertical: 0 },
  catalogMeta: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  catalogCount: { color: theme.colors.textMuted, fontSize: 12, fontWeight: "600" },
  pageIndicator: { color: theme.colors.textSubtle, fontSize: 12 },
  cardGrid: { flex: 1 },
  columnWrapper: { gap: 12 },
  cardInfo: { flex: 1, position: "relative", paddingLeft: 30 },
  cardIcon: { position: "absolute", left: 0, top: 1 },
  cardName: { color: theme.colors.text, fontSize: 17, fontWeight: "700" },
  cardDesc: { color: theme.colors.textMuted, fontSize: 13, lineHeight: 18, marginTop: 5 },
  arrow: { color: "#4CC9F0", fontSize: 18 },
  pagination: { flexDirection: "row", justifyContent: "space-between", gap: 12, marginTop: 8, marginBottom: 20 },
  pageButton: { flex: 1, height: 46, borderRadius: 14, borderWidth: 1, borderColor: theme.colors.borderStrong, backgroundColor: theme.colors.surface, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  pageButtonDisabled: { opacity: 0.45 },
  pageButtonText: { color: theme.colors.primary, fontSize: 13, fontWeight: "700" },
  pageButtonTextDisabled: { color: theme.colors.textSubtle },
  empty: { minHeight: 260, justifyContent: "center", alignItems: "center", padding: 30 },
  emptyTitle: { color: theme.colors.text, fontSize: 17, fontWeight: "700", textAlign: "center" },
  emptyText: { color: theme.colors.textMuted, fontSize: 13, textAlign: "center", marginTop: 6 },

  // Estilos do Modal de Detalhes Rápidos
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#0B0D17",
    width: "85%",
    borderRadius: 25,
    overflow: "hidden",
  },
  modalImage: { width: "100%", height: 200 },
  modalPlaceholder: { width: "100%", height: 200, backgroundColor: theme.colors.surfaceElevated, alignItems: "center", justifyContent: "center", gap: 12 },
  modalAbbreviation: { color: theme.colors.text, fontSize: 28, fontWeight: "800", letterSpacing: 4 },
  modalPadding: { padding: 20 },
  modalTitle: { color: "#FFF", fontSize: 26, fontWeight: "bold" },
  modalSub: { color: "#4CC9F0", fontSize: 14, marginTop: 5 },
  divider: { height: 1, backgroundColor: "#1A1E2E", marginVertical: 15 },
  summaryLabel: {
    color: "#555",
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1,
    marginBottom: 8,
  },
  summaryText: {
    color: "#BBB",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  btnAction: {
    backgroundColor: "#4CC9F0",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  btnActionText: { color: "#000", fontWeight: "bold" },
  btnClose: { marginTop: 15, alignItems: "center" },
  btnCloseText: { color: "#666" },

  // Estilos do Novo Modal de Info (Botão I)
  infoModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.85)",
    justifyContent: "center",
    padding: 25,
  },
  infoModalContent: {
    backgroundColor: "#0B0D17",
    borderRadius: 30,
    padding: 25,
    borderWidth: 1,
    borderColor: "#4CC9F0",
  },
  infoModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    gap: 10,
  },
  infoModalTitle: { color: "#FFF", fontSize: 22, fontWeight: "bold" },
  infoModalText: {
    color: "#BBB",
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 15,
  },
  sectionTitle: {
    color: "#4CC9F0",
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 8,
    textTransform: "uppercase",
  },
  highlight: { color: "#FFF", fontWeight: "bold" },
  infoCloseButton: {
    backgroundColor: "#4CC9F0",
    padding: 16,
    borderRadius: 15,
    alignItems: "center",
    marginTop: 10,
  },
  infoCloseButtonText: { color: "#000", fontWeight: "bold" },
});
