import React from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../src/context/AuthContext";
import { useUserParticipations } from "../../src/hooks/useParticipations";

export default function ProfileScreen() {
    const { user, logout } = useAuth();
    const { data: participations } = useUserParticipations();

    const handleLogout = () => {
        Alert.alert("Déconnexion", "Voulez-vous vous déconnecter ?", [
            { text: "Annuler", style: "cancel" },
            {
                text: "Déconnexion",
                style: "destructive",
                onPress: async () => {
                    await logout();
                    router.replace("/(auth)/login");
                },
            },
        ]);
    };

    const stats = [
        {
            icon: "checkmark-done" as const,
            label: "Missions réalisées",
            value: user?.completedMissions ?? 0,
            color: "#2ECC71",
        },
        {
            icon: "calendar" as const,
            label: "Missions inscrites",
            value: participations?.length ?? 0,
            color: "#1B98E0",
        },
        {
            icon: "time" as const,
            label: "Membre depuis",
            value: user?.joinedDate
                ? new Date(user.joinedDate).toLocaleDateString("fr-FR", {
                    month: "short",
                    year: "numeric",
                })
                : "—",
            color: "#8E9AAF",
        },
    ];

    return (
        <SafeAreaView style={styles.container} edges={["top"]}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Profil</Text>
            </View>

            {/* Avatar & Name */}
            <View style={styles.profileSection}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                        {user?.name
                            ?.split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase() ?? "?"}
                    </Text>
                </View>
                <Text style={styles.userName}>{user?.name}</Text>
                <Text style={styles.userEmail}>{user?.email}</Text>
            </View>

            {/* Stats */}
            <View style={styles.statsContainer}>
                {stats.map((stat, idx) => (
                    <View key={idx} style={styles.statCard}>
                        <View style={[styles.statIcon, { backgroundColor: stat.color + "15" }]}>
                            <Ionicons name={stat.icon} size={22} color={stat.color} />
                        </View>
                        <Text style={styles.statValue}>{stat.value}</Text>
                        <Text style={styles.statLabel}>{stat.label}</Text>
                    </View>
                ))}
            </View>

            {/* Menu */}
            <View style={styles.menuContainer}>
                <TouchableOpacity style={styles.menuItem}>
                    <View style={styles.menuLeft}>
                        <View style={[styles.menuIcon, { backgroundColor: "#1B98E015" }]}>
                            <Ionicons name="notifications-outline" size={20} color="#1B98E0" />
                        </View>
                        <Text style={styles.menuText}>Notifications</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#D0D7E2" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.menuItem}>
                    <View style={styles.menuLeft}>
                        <View style={[styles.menuIcon, { backgroundColor: "#2ECC7115" }]}>
                            <Ionicons name="settings-outline" size={20} color="#2ECC71" />
                        </View>
                        <Text style={styles.menuText}>Paramètres</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#D0D7E2" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.menuItem}>
                    <View style={styles.menuLeft}>
                        <View style={[styles.menuIcon, { backgroundColor: "#8E9AAF15" }]}>
                            <Ionicons name="help-circle-outline" size={20} color="#8E9AAF" />
                        </View>
                        <Text style={styles.menuText}>Aide</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#D0D7E2" />
                </TouchableOpacity>
            </View>

            {/* Logout */}
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={20} color="#E74C3C" />
                <Text style={styles.logoutText}>Se déconnecter</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFB",
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 8,
        paddingBottom: 8,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: "800",
        color: "#1A2B4A",
        letterSpacing: -0.5,
    },

    // Profile
    profileSection: {
        alignItems: "center",
        paddingVertical: 20,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: "#1B98E0",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12,
        shadowColor: "#1B98E0",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 6,
    },
    avatarText: {
        fontSize: 28,
        fontWeight: "800",
        color: "#FFFFFF",
    },
    userName: {
        fontSize: 22,
        fontWeight: "700",
        color: "#1A2B4A",
    },
    userEmail: {
        fontSize: 14,
        color: "#8E9AAF",
        marginTop: 2,
    },

    // Stats
    statsContainer: {
        flexDirection: "row",
        paddingHorizontal: 24,
        gap: 12,
        marginBottom: 24,
    },
    statCard: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        alignItems: "center",
        shadowColor: "#1A2B4A",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    statIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 8,
    },
    statValue: {
        fontSize: 20,
        fontWeight: "800",
        color: "#1A2B4A",
    },
    statLabel: {
        fontSize: 11,
        color: "#8E9AAF",
        marginTop: 2,
        textAlign: "center",
    },

    // Menu
    menuContainer: {
        marginHorizontal: 24,
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        overflow: "hidden",
        shadowColor: "#1A2B4A",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    menuItem: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 18,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#F4F6F9",
    },
    menuLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    menuIcon: {
        width: 36,
        height: 36,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
    },
    menuText: {
        fontSize: 15,
        fontWeight: "600",
        color: "#1A2B4A",
    },

    // Logout
    logoutButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        marginHorizontal: 24,
        marginTop: 24,
        paddingVertical: 16,
        backgroundColor: "#FEF2F2",
        borderRadius: 14,
    },
    logoutText: {
        fontSize: 15,
        fontWeight: "600",
        color: "#E74C3C",
    },
});
