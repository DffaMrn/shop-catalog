import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const BASE_URL = "https://pokeapi.co/api/v2/pokemon";
const LIMIT = 20;

const TYPE_COLORS = {
  fire: "#FF6B35",
  water: "#4FC3F7",
  grass: "#66BB6A",
  electric: "#FFD54F",
  psychic: "#F48FB1",
  ice: "#80DEEA",
  dragon: "#7E57C2",
  dark: "#546E7A",
  fairy: "#F06292",
  normal: "#BDBDBD",
  fighting: "#EF5350",
  flying: "#90CAF9",
  poison: "#AB47BC",
  ground: "#BCAAA4",
  rock: "#8D6E63",
  bug: "#AED581",
  ghost: "#7E57C2",
  steel: "#B0BEC5",
};

const getTypeColor = (type) => TYPE_COLORS[type] || "#BDBDBD";

const getPokeId = (url) => {
  const parts = url.split("/").filter(Boolean);
  return parts[parts.length - 1];
};

const getSprite = (id) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

export default function App() {
  const [allPokemon, setAllPokemon] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detail, setDetail] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const abortRef = useRef(null);

  // ─── FETCH LIST ──────────────────────────────────────────
  const fetchPokemon = useCallback(async (currentOffset = 0, isRefresh = false) => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    if (currentOffset === 0) {
      isRefresh ? setRefreshing(true) : setLoading(true);
    } else {
      setLoadingMore(true);
    }
    setError("");

    try {
      const res = await fetch(
        `${BASE_URL}?limit=${LIMIT}&offset=${currentOffset}`,
        { signal: abortRef.current.signal }
      );
      if (!res.ok) throw new Error("Gagal mengambil data.");
      const data = await res.json();

      const list = data.results.map((p) => ({
        name: p.name,
        id: getPokeId(p.url),
        url: p.url,
      }));

      setHasMore(data.next !== null);

      if (currentOffset === 0) {
        setAllPokemon(list);
        setOffset(LIMIT);
      } else {
        setAllPokemon((prev) => [...prev, ...list]);
        setOffset((prev) => prev + LIMIT);
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        setError("Gagal mengambil data. Cek koneksi internet.");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchPokemon(0);
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  // ─── FETCH DETAIL ────────────────────────────────────────
  const fetchDetail = async (id) => {
    setDetailLoading(true);
    setDetail(null);
    try {
      const res = await fetch(`${BASE_URL}/${id}`);
      const data = await res.json();
      setDetail({
        id: data.id,
        name: data.name,
        height: data.height,
        weight: data.weight,
        types: data.types.map((t) => t.type.name),
        abilities: data.abilities.map((a) => a.ability.name),
        hp: data.stats[0].base_stat,
        attack: data.stats[1].base_stat,
        defense: data.stats[2].base_stat,
        speed: data.stats[5].base_stat,
      });
    } catch {
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleSelect = (pokemon) => {
    setSelected(pokemon);
    fetchDetail(pokemon.id);
  };

  // ─── FAVORITES ───────────────────────────────────────────
  const toggleFav = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  };

  const isFav = (id) => favorites.includes(id);

  // ─── FILTER ──────────────────────────────────────────────
  const filtered = allPokemon.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.id.toString().includes(search)
  );

  // ─── RENDER ITEM ─────────────────────────────────────────
  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.85}
      onPress={() => handleSelect(item)}
    >
      <Image
        source={{ uri: getSprite(item.id) }}
        style={styles.sprite}
        resizeMode="contain"
      />
      <View style={styles.cardInfo}>
        <Text style={styles.pokeId}>#{String(item.id).padStart(3, "0")}</Text>
        <Text style={styles.pokeName}>
          {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.favBtn}
        onPress={() => toggleFav(item.id)}
      >
        <Text style={styles.favBtnText}>{isFav(item.id) ? "❤️" : "🤍"}</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  // ─── LOADING STATE ───────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={styles.centerScreen}>
        <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />
        <ActivityIndicator size="large" color="#EF5350" />
        <Text style={styles.loadingText}>Memuat data Pokemon...</Text>
      </SafeAreaView>
    );
  }

  // ─── ERROR STATE ─────────────────────────────────────────
  if (error && allPokemon.length === 0) {
    return (
      <SafeAreaView style={styles.centerScreen}>
        <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />
        <Text style={styles.errorEmoji}>⚠️</Text>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryBtn}
          onPress={() => fetchPokemon(0)}
        >
          <Text style={styles.retryBtnText}>Coba Lagi</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>PokeDex 🔴</Text>
        <Text style={styles.headerSub}>
          {filtered.length} Pokemon • ❤️ {favorites.length} Favorit
        </Text>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <TextInput
          style={styles.searchInput}
          placeholder="Cari nama atau nomor Pokemon..."
          placeholderTextColor="#BBBBBB"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <Text style={styles.clearBtn}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchPokemon(0, true)}
            colors={["#EF5350"]}
          />
        }
        onEndReached={() => {
          if (hasMore && !loadingMore && !search) {
            fetchPokemon(offset);
          }
        }}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footerLoading}>
              <ActivityIndicator size="small" color="#EF5350" />
              <Text style={styles.footerText}>Memuat lebih banyak...</Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyEmoji}>🔍</Text>
            <Text style={styles.emptyTitle}>Pokemon tidak ditemukan</Text>
            <Text style={styles.emptyHint}>Coba nama atau nomor lain</Text>
          </View>
        }
      />

      {/* Detail Modal */}
      <Modal
        visible={selected !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setSelected(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setSelected(null)}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>

            {detailLoading ? (
              <View style={styles.modalLoading}>
                <ActivityIndicator size="large" color="#EF5350" />
                <Text style={styles.loadingText}>Memuat detail...</Text>
              </View>
            ) : detail ? (
              <>
                <Image
                  source={{ uri: getSprite(detail.id) }}
                  style={styles.modalSprite}
                  resizeMode="contain"
                />
                <Text style={styles.modalId}>
                  #{String(detail.id).padStart(3, "0")}
                </Text>
                <Text style={styles.modalName}>
                  {detail.name.charAt(0).toUpperCase() + detail.name.slice(1)}
                </Text>

                {/* Types */}
                <View style={styles.typesRow}>
                  {detail.types.map((t) => (
                    <View
                      key={t}
                      style={[styles.typeBadge, { backgroundColor: getTypeColor(t) }]}
                    >
                      <Text style={styles.typeText}>{t}</Text>
                    </View>
                  ))}
                </View>

                {/* Info */}
                <View style={styles.infoRow}>
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Tinggi</Text>
                    <Text style={styles.infoValue}>{detail.height / 10} m</Text>
                  </View>
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Berat</Text>
                    <Text style={styles.infoValue}>{detail.weight / 10} kg</Text>
                  </View>
                </View>

                {/* Stats */}
                <View style={styles.statsWrap}>
                  {[
                    { label: "HP", value: detail.hp, color: "#EF5350" },
                    { label: "ATK", value: detail.attack, color: "#FF7043" },
                    { label: "DEF", value: detail.defense, color: "#42A5F5" },
                    { label: "SPD", value: detail.speed, color: "#66BB6A" },
                  ].map((s) => (
                    <View key={s.label} style={styles.statRow}>
                      <Text style={styles.statLabel}>{s.label}</Text>
                      <View style={styles.statBarBg}>
                        <View
                          style={[
                            styles.statBar,
                            {
                              width: `${Math.min((s.value / 150) * 100, 100)}%`,
                              backgroundColor: s.color,
                            },
                          ]}
                        />
                      </View>
                      <Text style={styles.statValue}>{s.value}</Text>
                    </View>
                  ))}
                </View>

                {/* Abilities */}
                <Text style={styles.abilityTitle}>Kemampuan</Text>
                <View style={styles.abilitiesRow}>
                  {detail.abilities.map((a) => (
                    <View key={a} style={styles.abilityBadge}>
                      <Text style={styles.abilityText}>{a}</Text>
                    </View>
                  ))}
                </View>

                {/* Fav button */}
                <TouchableOpacity
                  style={[
                    styles.modalFavBtn,
                    isFav(String(detail.id)) && styles.modalFavBtnActive,
                  ]}
                  onPress={() => toggleFav(String(detail.id))}
                >
                  <Text style={styles.modalFavBtnText}>
                    {isFav(String(detail.id))
                      ? "❤️ Hapus dari Favorit"
                      : "🤍 Tambah ke Favorit"}
                  </Text>
                </TouchableOpacity>
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  centerScreen: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },

  // Header
  header: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#EEEEEE",
  },
  headerTitle: { fontSize: 26, fontWeight: "900", color: "#EF5350" },
  headerSub: { fontSize: 12, color: "#AAAAAA", marginTop: 2 },

  // Search
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: "#EEEEEE",
  },
  searchInput: { flex: 1, fontSize: 14, color: "#111111" },
  clearBtn: { fontSize: 14, color: "#AAAAAA", paddingLeft: 8 },

  // List
  listContent: { paddingHorizontal: 8, paddingBottom: 32 },

  // Card
  card: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    margin: 6,
    padding: 14,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  sprite: { width: 90, height: 90, marginBottom: 8 },
  cardInfo: { alignItems: "center" },
  pokeId: { fontSize: 11, color: "#AAAAAA", fontWeight: "700" },
  pokeName: { fontSize: 14, fontWeight: "800", color: "#111111", marginTop: 2 },
  favBtn: { position: "absolute", top: 8, right: 8 },
  favBtnText: { fontSize: 16 },

  // Loading / Error / Empty
  loadingText: { color: "#888888", marginTop: 12, fontSize: 14 },
  errorEmoji: { fontSize: 48, marginBottom: 12 },
  errorText: { fontSize: 14, color: "#EF5350", fontWeight: "700", textAlign: "center", marginBottom: 16 },
  retryBtn: {
    backgroundColor: "#EF5350",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 14,
  },
  retryBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
  footerLoading: { alignItems: "center", paddingVertical: 16 },
  footerText: { color: "#AAAAAA", fontSize: 12, marginTop: 6 },
  emptyWrap: { alignItems: "center", paddingTop: 60 },
  emptyEmoji: { fontSize: 52, marginBottom: 14 },
  emptyTitle: { fontSize: 17, fontWeight: "800", color: "#111111", marginBottom: 6 },
  emptyHint: { fontSize: 13, color: "#AAAAAA" },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
    maxHeight: "90%",
  },
  modalClose: {
    alignSelf: "flex-end",
    backgroundColor: "#F5F5F5",
    width: 32,
    height: 32,
    borderRadius: 99,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  modalCloseText: { fontSize: 14, color: "#888888", fontWeight: "700" },
  modalLoading: { alignItems: "center", paddingVertical: 40 },
  modalSprite: { width: 140, height: 140, alignSelf: "center" },
  modalId: { fontSize: 13, color: "#AAAAAA", textAlign: "center", fontWeight: "700" },
  modalName: { fontSize: 26, fontWeight: "900", color: "#111111", textAlign: "center", marginBottom: 10 },
  typesRow: { flexDirection: "row", justifyContent: "center", gap: 8, marginBottom: 16 },
  typeBadge: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 99 },
  typeText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700", textTransform: "capitalize" },
  infoRow: { flexDirection: "row", justifyContent: "space-around", marginBottom: 16 },
  infoItem: { alignItems: "center" },
  infoLabel: { fontSize: 11, color: "#AAAAAA", fontWeight: "700" },
  infoValue: { fontSize: 16, fontWeight: "900", color: "#111111", marginTop: 2 },
  statsWrap: { marginBottom: 16 },
  statRow: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  statLabel: { width: 36, fontSize: 11, fontWeight: "700", color: "#888888" },
  statBarBg: { flex: 1, height: 8, backgroundColor: "#EEEEEE", borderRadius: 99, marginHorizontal: 8 },
  statBar: { height: 8, borderRadius: 99 },
  statValue: { width: 32, fontSize: 12, fontWeight: "700", color: "#111111", textAlign: "right" },
  abilityTitle: { fontSize: 12, fontWeight: "700", color: "#AAAAAA", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 },
  abilitiesRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  abilityBadge: { backgroundColor: "#F5F5F5", paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99 },
  abilityText: { fontSize: 12, fontWeight: "700", color: "#111111", textTransform: "capitalize" },
  modalFavBtn: {
    backgroundColor: "#F5F5F5",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#EEEEEE",
  },
  modalFavBtnActive: { backgroundColor: "#FFE4E4", borderColor: "#EF5350" },
  modalFavBtnText: { fontWeight: "800", fontSize: 14, color: "#111111" },
});