import React, { useState, useMemo } from "react";
import {
    View,
    Text,
    TextInput,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Image,
    ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useMissions } from "../../src/hooks/useMissions";
import { Mission, CATEGORY_LABELS, CATEGORY_COLORS } from "../../src/types";

type CategoryFilter = Mission["category"] | "all";

export default function ExploreMissions() {
    const { data: missions, isLoading, isError, refetch } = useMissions();
    const [search, setSearch] = useState("");
    const [activeFilter, setActiveFilter] = useState<CategoryFilter>("all");

    const filters: { key: CategoryFilter; label: string }[] = [
        { key: "all", label: "Toutes" },
        { key: "beach_cleanup", label: "Plages" },
        { key: "tree_planting", label: "Arbres" },
        { key: "zero_waste", label: "Zéro Déchet" },
    ];

    const filtered = useMemo(() => {
        if (!missions) return [];
        return missions.filter((m) => {
            const matchesCategory = activeFilter === "all" || m.category === activeFilter;
            const matchesSearch =
                search.trim() === "" ||
                m.title.toLowerCase().includes(search.toLowerCase()) ||
                m.location.toLowerCase().includes(search.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [missions, activeFilter, search]);

    const spotsLeft = (m: Mission): number => m.totalSpots - m.registeredCount;

    const renderMission = ({ item }: { item: Mission }) => (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.85}
            onPress={() => router.push(`/mission/${item.id}`)}
        >
            <Image source={{ uri: item.imageUrl }} style={styles.cardImage} />
            <View style={styles.cardBody}>
                <View style={styles.cardHeader}>
                    <View
                        style={[
                            styles.categoryBadge,
                            { backgroundColor: CATEGORY_COLORS[item.category] + "18" },
                        ]}
                    >
                        <Text
                            style={[
                                styles.categoryText,
                                { color: CATEGORY_COLORS[item.category] },
                            ]}
                        >
                            {CATEGORY_LABELS[item.category]}
                        </Text>
                    </View>
                    <Text style={styles.spotsText}>
                        {spotsLeft(item) > 0
                            ? `${spotsLeft(item)} places`
                            : "Complet"}
                    </Text>
                </View>

                <Text style={styles.cardTitle} numberOfLines={2}>
                    {item.title}
                </Text>

                <View style={styles.cardMeta}>
                    <View style={styles.metaItem}>
                        <Ionicons name="calendar-outline" size={14} color="#8E9AAF" />
                        <Text style={styles.metaText}>
                            {new Date(item.date).toLocaleDateString("fr-FR", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                            })}
                        </Text>
                    </View>
                    <View style={styles.metaItem}>
                        <Ionicons name="location-outline" size={14} color="#8E9AAF" />
                        <Text style={styles.metaText} numberOfLines={1}>
                            {item.location}
                        </Text>
                    </View>
                </View>

                {/* Progress bar */}
                <View style={styles.progressContainer}>
                    <View style={styles.progressTrack}>
                        <View
                            style={[
                                styles.progressFill,
                                {
                                    width: `${Math.min((item.registeredCount / item.totalSpots) * 100, 100)}%`,
                                    backgroundColor:
                                        spotsLeft(item) <= 0 ? "#E74C3C" : CATEGORY_COLORS[item.category],
                                },
                            ]}
                        />
                    </View>
                    <Text style={styles.progressText}>
                        {item.registeredCount}/{item.totalSpots}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    // ─── Loading State ────────────────────────────────────────────────
    if (isLoading) {
        return (
            <SafeAreaView style={styles.centered}>
                <ActivityIndicator size="large" color="#1B98E0" />
                <Text style={styles.loadingText}>Chargement des missions...</Text>
            </SafeAreaView>
        );
    }

    // ─── Error State ──────────────────────────────────────────────────
    if (isError) {
        return (
            <SafeAreaView style={styles.centered}>
                <Ionicons name="cloud-offline-outline" size={48} color="#E74C3C" />
                <Text style={styles.errorText}>Impossible de charger les missions</Text>
                <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
                    <Text style={styles.retryText}>Réessayer</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={["top"]}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Découvrir</Text>
                    <Text style={styles.subtitle}>Les missions près de chez vous</Text>
                </View>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <Ionicons name="search-outline" size={20} color="#8E9AAF" />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Rechercher une mission..."
                    placeholderTextColor="#B0BAC9"
                    value={search}
                    onChangeText={setSearch}
                />
                {search.length > 0 && (
                    <TouchableOpacity onPress={() => setSearch("")}>
                        <Ionicons name="close-circle" size={20} color="#B0BAC9" />
                    </TouchableOpacity>
                )}
            </View>

            {/* Category Filters */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.filtersScrollView}
                contentContainerStyle={styles.filtersContainer}
            >
                {filters.map((f) => (
                    <TouchableOpacity
                        key={f.key}
                        style={[
                            styles.filterChip,
                            activeFilter === f.key && styles.filterChipActive,
                        ]}
                        onPress={() => setActiveFilter(f.key)}
                    >
                        <Text
                            style={[
                                styles.filterText,
                                activeFilter === f.key && styles.filterTextActive,
                            ]}
                        >
                            {f.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Missions List */}
            <FlatList
                data={filtered}
                keyExtractor={(item) => item.id}
                renderItem={renderMission}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="search" size={48} color="#D0D7E2" />
                        <Text style={styles.emptyText}>Aucune mission trouvée</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFB",
    },
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F8FAFB",
        paddingHorizontal: 28,
    },
    loadingText: {
        marginTop: 12,
        fontSize: 15,
        color: "#8E9AAF",
    },
    errorText: {
        marginTop: 12,
        fontSize: 16,
        color: "#1A2B4A",
        fontWeight: "600",
    },
    retryButton: {
        marginTop: 16,
        backgroundColor: "#1B98E0",
        paddingHorizontal: 28,
        paddingVertical: 12,
        borderRadius: 12,
    },
    retryText: {
        color: "#FFFFFF",
        fontWeight: "600",
        fontSize: 14,
    },

    // Header
    header: {
        paddingHorizontal: 24,
        paddingTop: 8,
        paddingBottom: 16,
    },
    greeting: {
        fontSize: 28,
        fontWeight: "800",
        color: "#1A2B4A",
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 14,
        color: "#8E9AAF",
        marginTop: 2,
    },

    // Search
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginHorizontal: 24,
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        paddingHorizontal: 16,
        height: 48,
        shadowColor: "#1A2B4A",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 15,
        color: "#1A2B4A",
    },

    // Filters
    filtersScrollView: {
        maxHeight: 52,
        marginTop: 16,
    },
    filtersContainer: {
        paddingHorizontal: 24,
        gap: 8,
    },
    filterChip: {
        paddingHorizontal: 18,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: "#FFFFFF",
        borderWidth: 1.5,
        borderColor: "#E8ECF1",
        marginRight: 4,
    },
    filterChipActive: {
        backgroundColor: "#1B98E0",
        borderColor: "#1B98E0",
    },
    filterText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#8E9AAF",
    },
    filterTextActive: {
        color: "#FFFFFF",
    },

    // List
    list: {
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: 16,
    },

    // Card
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        marginBottom: 16,
        overflow: "hidden",
        shadowColor: "#1A2B4A",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 16,
        elevation: 4,
    },
    cardImage: {
        width: "100%",
        height: 160,
        backgroundColor: "#E8ECF1",
    },
    cardBody: {
        padding: 18,
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
    },
    categoryBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    categoryText: {
        fontSize: 11,
        fontWeight: "700",
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    spotsText: {
        fontSize: 12,
        color: "#8E9AAF",
        fontWeight: "600",
    },
    cardTitle: {
        fontSize: 17,
        fontWeight: "700",
        color: "#1A2B4A",
        lineHeight: 22,
        marginBottom: 10,
    },
    cardMeta: {
        flexDirection: "row",
        gap: 16,
        marginBottom: 12,
    },
    metaItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    metaText: {
        fontSize: 12,
        color: "#8E9AAF",
        maxWidth: 120,
    },

    // Progress
    progressContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    progressTrack: {
        flex: 1,
        height: 6,
        backgroundColor: "#F0F2F5",
        borderRadius: 3,
        overflow: "hidden",
    },
    progressFill: {
        height: "100%",
        borderRadius: 3,
    },
    progressText: {
        fontSize: 11,
        color: "#8E9AAF",
        fontWeight: "600",
    },

    // Empty
    emptyContainer: {
        alignItems: "center",
        paddingTop: 60,
    },
    emptyText: {
        marginTop: 12,
        fontSize: 15,
        color: "#8E9AAF",
    },
});
