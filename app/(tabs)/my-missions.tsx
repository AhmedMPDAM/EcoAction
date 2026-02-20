import React from "react";
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useMissions } from "../../src/hooks/useMissions";
import {
    useUserParticipations,
    useCancelParticipation,
} from "../../src/hooks/useParticipations";
import { Mission, Participation, CATEGORY_LABELS, CATEGORY_COLORS } from "../../src/types";

interface MissionWithParticipation {
    mission: Mission;
    participation: Participation;
}

export default function MyMissionsScreen() {
    const { data: missions, isLoading: missionsLoading } = useMissions();
    const { data: participations, isLoading: partsLoading, isError } = useUserParticipations();
    const cancelMutation = useCancelParticipation();

    const isLoading = missionsLoading || partsLoading;

    const myMissions: MissionWithParticipation[] = React.useMemo(() => {
        if (!missions || !participations) return [];
        return participations
            .map((p) => {
                const mission = missions.find((m) => m.id === p.missionId);
                return mission ? { mission, participation: p } : null;
            })
            .filter((item): item is MissionWithParticipation => item !== null);
    }, [missions, participations]);

    const handleCancel = (item: MissionWithParticipation) => {
        Alert.alert(
            "Annuler la participation",
            `Voulez-vous annuler votre inscription à "${item.mission.title}" ?`,
            [
                { text: "Non", style: "cancel" },
                {
                    text: "Oui, annuler",
                    style: "destructive",
                    onPress: () =>
                        cancelMutation.mutate({
                            participationId: item.participation.id,
                            missionId: item.mission.id,
                        }),
                },
            ]
        );
    };

    const renderItem = ({ item }: { item: MissionWithParticipation }) => (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.85}
            onPress={() => router.push(`/mission/${item.mission.id}`)}
        >
            <View
                style={[
                    styles.cardAccent,
                    { backgroundColor: CATEGORY_COLORS[item.mission.category] },
                ]}
            />
            <View style={styles.cardContent}>
                <View style={styles.cardTop}>
                    <View
                        style={[
                            styles.categoryBadge,
                            { backgroundColor: CATEGORY_COLORS[item.mission.category] + "18" },
                        ]}
                    >
                        <Text
                            style={[
                                styles.categoryText,
                                { color: CATEGORY_COLORS[item.mission.category] },
                            ]}
                        >
                            {CATEGORY_LABELS[item.mission.category]}
                        </Text>
                    </View>
                </View>

                <Text style={styles.cardTitle} numberOfLines={2}>
                    {item.mission.title}
                </Text>

                <View style={styles.cardMeta}>
                    <View style={styles.metaItem}>
                        <Ionicons name="calendar-outline" size={14} color="#8E9AAF" />
                        <Text style={styles.metaText}>
                            {new Date(item.mission.date).toLocaleDateString("fr-FR", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                            })}
                        </Text>
                    </View>
                    <View style={styles.metaItem}>
                        <Ionicons name="location-outline" size={14} color="#8E9AAF" />
                        <Text style={styles.metaText} numberOfLines={1}>
                            {item.mission.location}
                        </Text>
                    </View>
                </View>

                <View style={styles.cardActions}>
                    <Text style={styles.registeredLabel}>
                        <Ionicons name="checkmark-circle" size={14} color="#2ECC71" /> Inscrit
                    </Text>
                    <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => handleCancel(item)}
                    >
                        <Ionicons name="close-circle-outline" size={16} color="#E74C3C" />
                        <Text style={styles.cancelText}>Annuler</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );

    if (isLoading) {
        return (
            <SafeAreaView style={styles.centered}>
                <ActivityIndicator size="large" color="#1B98E0" />
                <Text style={styles.loadingText}>Chargement...</Text>
            </SafeAreaView>
        );
    }

    if (isError) {
        return (
            <SafeAreaView style={styles.centered}>
                <Ionicons name="cloud-offline-outline" size={48} color="#E74C3C" />
                <Text style={styles.errorText}>Erreur de chargement</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={["top"]}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Mes Missions</Text>
                <Text style={styles.headerSubtitle}>
                    {myMissions.length} mission{myMissions.length !== 1 ? "s" : ""} à venir
                </Text>
            </View>

            {/* List */}
            <FlatList
                data={myMissions}
                keyExtractor={(item) => item.participation.id}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <View style={styles.emptyIcon}>
                            <Ionicons name="leaf-outline" size={48} color="#D0D7E2" />
                        </View>
                        <Text style={styles.emptyTitle}>Aucune mission</Text>
                        <Text style={styles.emptySubtitle}>
                            Explorez les missions disponibles et inscrivez-vous !
                        </Text>
                        <TouchableOpacity
                            style={styles.exploreButton}
                            onPress={() => router.replace("/(tabs)")}
                        >
                            <Text style={styles.exploreButtonText}>Explorer</Text>
                        </TouchableOpacity>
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

    // Header
    header: {
        paddingHorizontal: 24,
        paddingTop: 8,
        paddingBottom: 20,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: "800",
        color: "#1A2B4A",
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        fontSize: 14,
        color: "#8E9AAF",
        marginTop: 2,
    },

    // List
    list: {
        paddingHorizontal: 24,
        paddingBottom: 16,
    },

    // Card
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        marginBottom: 14,
        flexDirection: "row",
        overflow: "hidden",
        shadowColor: "#1A2B4A",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 3,
    },
    cardAccent: {
        width: 5,
    },
    cardContent: {
        flex: 1,
        padding: 18,
    },
    cardTop: {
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
        fontSize: 10,
        fontWeight: "700",
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#1A2B4A",
        lineHeight: 21,
        marginBottom: 8,
    },
    cardMeta: {
        flexDirection: "row",
        gap: 14,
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
        maxWidth: 110,
    },
    cardActions: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderTopWidth: 1,
        borderTopColor: "#F4F6F9",
        paddingTop: 12,
    },
    registeredLabel: {
        fontSize: 13,
        color: "#2ECC71",
        fontWeight: "600",
    },
    cancelButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        backgroundColor: "#FEF2F2",
    },
    cancelText: {
        fontSize: 12,
        color: "#E74C3C",
        fontWeight: "600",
    },

    // Empty
    emptyContainer: {
        alignItems: "center",
        paddingTop: 80,
    },
    emptyIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: "#F4F6F9",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#1A2B4A",
    },
    emptySubtitle: {
        fontSize: 14,
        color: "#8E9AAF",
        marginTop: 6,
        textAlign: "center",
        paddingHorizontal: 40,
    },
    exploreButton: {
        marginTop: 20,
        backgroundColor: "#1B98E0",
        paddingHorizontal: 32,
        paddingVertical: 12,
        borderRadius: 12,
    },
    exploreButtonText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 14,
    },
});
