import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { useAuth } from "../../src/context/AuthContext";
import { Ionicons } from "@expo/vector-icons";

export default function LoginScreen() {
    const { login } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async () => {
        if (!email.trim() || !password.trim()) {
            Alert.alert("Erreur", "Veuillez remplir tous les champs.");
            return;
        }

        setLoading(true);
        try {
            const success = await login(email.trim(), password);
            if (success) {
                router.replace("/(tabs)");
            } else {
                Alert.alert("Erreur", "Email ou mot de passe incorrect.");
            }
        } catch {
            Alert.alert("Erreur", "Impossible de se connecter au serveur.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <View style={styles.inner}>
                {/* Logo Section */}
                <View style={styles.logoSection}>
                    <View style={styles.logoCircle}>
                        <Ionicons name="leaf" size={40} color="#FFFFFF" />
                    </View>
                    <Text style={styles.appName}>EcoAction</Text>
                    <Text style={styles.tagline}>Agissons ensemble pour la planète</Text>
                </View>

                {/* Form */}
                <View style={styles.form}>
                    <Text style={styles.title}>Connexion</Text>

                    <View style={styles.inputContainer}>
                        <Ionicons name="mail-outline" size={20} color="#8E9AAF" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Adresse email"
                            placeholderTextColor="#B0BAC9"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Ionicons name="lock-closed-outline" size={20} color="#8E9AAF" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Mot de passe"
                            placeholderTextColor="#B0BAC9"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry={!showPassword}
                        />
                        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                            <Ionicons
                                name={showPassword ? "eye-off-outline" : "eye-outline"}
                                size={20}
                                color="#8E9AAF"
                            />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={[styles.button, loading && styles.buttonDisabled]}
                        onPress={handleLogin}
                        disabled={loading}
                        activeOpacity={0.8}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.buttonText}>Se connecter</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.linkButton}
                        onPress={() => router.push("/(auth)/register")}
                    >
                        <Text style={styles.linkText}>
                            Pas de compte ?{" "}
                            <Text style={styles.linkTextBold}>Créer un compte</Text>
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFB",
    },
    inner: {
        flex: 1,
        justifyContent: "center",
        paddingHorizontal: 28,
    },
    logoSection: {
        alignItems: "center",
        marginBottom: 40,
    },
    logoCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: "#2ECC71",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 16,
        shadowColor: "#2ECC71",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    appName: {
        fontSize: 32,
        fontWeight: "800",
        color: "#1A2B4A",
        letterSpacing: -0.5,
    },
    tagline: {
        fontSize: 14,
        color: "#8E9AAF",
        marginTop: 4,
    },
    form: {
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        padding: 28,
        shadowColor: "#1A2B4A",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 20,
        elevation: 4,
    },
    title: {
        fontSize: 22,
        fontWeight: "700",
        color: "#1A2B4A",
        marginBottom: 24,
    },
    inputContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F4F6F9",
        borderRadius: 14,
        paddingHorizontal: 16,
        marginBottom: 14,
        height: 52,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: "#1A2B4A",
    },
    button: {
        backgroundColor: "#1B98E0",
        borderRadius: 14,
        height: 52,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 10,
        shadowColor: "#1B98E0",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 6,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    buttonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },
    linkButton: {
        marginTop: 20,
        alignItems: "center",
    },
    linkText: {
        fontSize: 14,
        color: "#8E9AAF",
    },
    linkTextBold: {
        color: "#1B98E0",
        fontWeight: "600",
    },
});
