import React from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Image,
    Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useMission } from "../../src/hooks/useMissions";
import {
    useUserParticipations,
    useRegisterMission,
    useCancelParticipation,
} from "../../src/hooks/useParticipations";
import { CATEGORY_LABELS, CATEGORY_COLORS } from "../../src/types";

export default function MissionDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { data: mission, isLoading, isError } = useMission(id ?? "");
    const { data: participations } = useUserParticipations();
    const registerMutation = useRegisterMission();
    const cancelMutation = useCancelParticipation();

    // Check if user is already registered
    const participation = participations?.find((p) => p.missionId === id);
    const isRegistered = !!participation;
    const spotsLeft = mission ? mission.totalSpots - mission.registeredCount : 0;
    const isFull = spotsLeft <= 0 && !isRegistered;

    const handleRegister = () => {
        if (!id) return;
        registerMutation.mutate(id, {
            onError: () => Alert.alert("Erreur", "Impossible de s'inscrire."),
        });
    };

    const handleCancel = () => {
        if (!participation || !id) return;
        Alert.alert(
            "Annuler la participation",
            "Voulez-vous annuler votre inscription ?",
            [
                { text: "Non", style: "cancel" },
                {
                    text: "Oui, annuler",
                    style: "destructive",
                    onPress: () =>
                        cancelMutation.mutate({
                            participationId: participation.id,
                            missionId: id,
                        }),
                },
            ]
        );
    };

    if (isLoading) {
        return (
            <SafeAreaView style={styles.centered}>
                <ActivityIndicator size="large" color="#1B98E0" />
            </SafeAreaView>
        );
    }

    if (isError || !mission) {
        return (
            <SafeAreaView style={styles.centered}>
                <Ionicons name="alert-circle-outline" size={48} color="#E74C3C" />
                <Text style={styles.errorText}>Mission introuvable</Text>
                <TouchableOpacity style={styles.backLink} onPress={() => router.back()}>
                    <Text style={styles.backLinkText}>Retour</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    const categoryColor = CATEGORY_COLORS[mission.category];

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Hero Image */}
                <View style={styles.imageContainer}>
                    <Image source={{ uri: mission.imageUrl }} style={styles.heroImage} />
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                    >
                        <Ionicons name="arrow-back" size={22} color="#1A2B4A" />
                    </TouchableOpacity>
                    <View style={styles.imageOverlay} />
                </View>

                {/* Content */}
                <View style={styles.content}>
                    {/* Category Badge */}
                    <View
                        style={[
                            styles.categoryBadge,
                            { backgroundColor: categoryColor + "18" },
                        ]}
                    >
                        <Text style={[styles.categoryText, { color: categoryColor }]}>
                            {CATEGORY_LABELS[mission.category]}
                        </Text>
                    </View>

                    <Text style={styles.title}>{mission.title}</Text>

                    {/* Info Cards */}
                    <View style={styles.infoRow}>
                        <View style={styles.infoCard}>
                            <Ionicons name="calendar" size={20} color="#1B98E0" />
                            <Text style={styles.infoLabel}>Date</Text>
                            <Text style={styles.infoValue}>
                                {new Date(mission.date).toLocaleDateString("fr-FR", {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                })}
                            </Text>
                        </View>
                        <View style={styles.infoCard}>
                            <Ionicons name="location" size={20} color="#2ECC71" />
                            <Text style={styles.infoLabel}>Lieu</Text>
                            <Text style={styles.infoValue} numberOfLines={2}>
                                {mission.location}
                            </Text>
                        </View>
                    </View>

                    {/* Spots Card */}
                    <View style={styles.spotsCard}>
                        <View style={styles.spotsHeader}>
                            <Text style={styles.spotsTitle}>Places disponibles</Text>
                            <Text
                                style={[
                                    styles.spotsCount,
                                    { color: spotsLeft > 0 ? "#2ECC71" : "#E74C3C" },
                                ]}
                            >
                                {spotsLeft > 0 ? `${spotsLeft} restantes` : "Complet"}
                            </Text>
                        </View>
                        <View style={styles.progressTrack}>
                            <View
                                style={[
                                    styles.progressFill,
                                    {
                                        width: `${Math.min(
                                            (mission.registeredCount / mission.totalSpots) * 100,
                                            100
                                        )}%`,
                                        backgroundColor: spotsLeft <= 0 ? "#E74C3C" : categoryColor,
                                    },
                                ]}
                            />
                        </View>
                        <Text style={styles.spotsDetail}>
                            {mission.registeredCount} / {mission.totalSpots} participants
                        </Text>
                    </View>

                    {/* Description */}
                    <View style={styles.descriptionSection}>
                        <Text style={styles.sectionTitle}>Description</Text>
                        <Text style={styles.description}>{mission.description}</Text>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Action Bar */}
            <SafeAreaView edges={["bottom"]} style={styles.bottomBar}>
                {isRegistered ? (
                    <TouchableOpacity
                        style={styles.cancelActionButton}
                        onPress={handleCancel}
                        disabled={cancelMutation.isPending}
                        activeOpacity={0.8}
                    >
                        {cancelMutation.isPending ? (
                            <ActivityIndicator color="#E74C3C" />
                        ) : (
                            <>
                                <Ionicons name="close-circle" size={20} color="#E74C3C" />
                                <Text style={styles.cancelActionText}>Annuler mon inscription</Text>
                            </>
                        )}
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={[
                            styles.registerButton,
                            isFull && styles.registerButtonDisabled,
                        ]}
                        onPress={handleRegister}
                        disabled={isFull || registerMutation.isPending}
                        activeOpacity={0.8}
                    >
                        {registerMutation.isPending ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <>
                                <Ionicons name="hand-left" size={20} color="#FFFFFF" />
                                <Text style={styles.registerText}>
                                    {isFull ? "Complet" : "S'inscrire à cette mission"}
                                </Text>
                            </>
                        )}
                    </TouchableOpacity>
                )}
            </SafeAreaView>
        </View>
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
    errorText: {
        marginTop: 12,
        fontSize: 16,
        fontWeight: "600",
        color: "#1A2B4A",
    },
    backLink: {
        marginTop: 16,
    },
    backLinkText: {
        fontSize: 14,
        color: "#1B98E0",
        fontWeight: "600",
    },

    // Hero
    imageContainer: {
        position: "relative",
    },
    heroImage: {
        width: "100%",
        height: 280,
        backgroundColor: "#E8ECF1",
    },
    imageOverlay: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 80,
        backgroundColor: "transparent",
    },
    backButton: {
        position: "absolute",
        top: 52,
        left: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "rgba(255,255,255,0.92)",
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },

    // Content
    content: {
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: 24,
        marginTop: -20,
        backgroundColor: "#F8FAFB",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
    },
    categoryBadge: {
        alignSelf: "flex-start",
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 8,
        marginBottom: 12,
    },
    categoryText: {
        fontSize: 11,
        fontWeight: "700",
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    title: {
        fontSize: 24,
        fontWeight: "800",
        color: "#1A2B4A",
        lineHeight: 30,
        marginBottom: 20,
    },

    // Info Cards
    infoRow: {
        flexDirection: "row",
        gap: 12,
        marginBottom: 16,
    },
    infoCard: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        shadowColor: "#1A2B4A",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    infoLabel: {
        fontSize: 11,
        color: "#8E9AAF",
        marginTop: 8,
        fontWeight: "600",
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    infoValue: {
        fontSize: 14,
        color: "#1A2B4A",
        fontWeight: "600",
        marginTop: 2,
    },

    // Spots
    spotsCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 18,
        marginBottom: 20,
        shadowColor: "#1A2B4A",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    spotsHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },
    spotsTitle: {
        fontSize: 14,
        fontWeight: "700",
        color: "#1A2B4A",
    },
    spotsCount: {
        fontSize: 14,
        fontWeight: "700",
    },
    progressTrack: {
        height: 8,
        backgroundColor: "#F0F2F5",
        borderRadius: 4,
        overflow: "hidden",
        marginBottom: 8,
    },
    progressFill: {
        height: "100%",
        borderRadius: 4,
    },
    spotsDetail: {
        fontSize: 12,
        color: "#8E9AAF",
    },

    // Description
    descriptionSection: {
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#1A2B4A",
        marginBottom: 10,
    },
    description: {
        fontSize: 15,
        lineHeight: 23,
        color: "#5A6B83",
    },

    // Bottom Bar
    bottomBar: {
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 24,
        paddingTop: 16,
        paddingBottom: 8,
        borderTopWidth: 1,
        borderTopColor: "#F0F2F5",
        shadowColor: "#1A2B4A",
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
        elevation: 10,
    },
    registerButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        backgroundColor: "#1B98E0",
        borderRadius: 14,
        height: 54,
        shadowColor: "#1B98E0",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 6,
    },
    registerButtonDisabled: {
        backgroundColor: "#D0D7E2",
        shadowOpacity: 0,
    },
    registerText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },
    cancelActionButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        backgroundColor: "#FEF2F2",
        borderRadius: 14,
        height: 54,
        borderWidth: 1.5,
        borderColor: "#FECACA",
    },
    cancelActionText: {
        color: "#E74C3C",
        fontSize: 16,
        fontWeight: "700",
    },
});
