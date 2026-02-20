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

export default function RegisterScreen() {
    const { register } = useAuth();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleRegister = async () => {
        if (!name.trim() || !email.trim() || !password.trim()) {
            Alert.alert("Erreur", "Veuillez remplir tous les champs.");
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert("Erreur", "Les mots de passe ne correspondent pas.");
            return;
        }
        if (password.length < 6) {
            Alert.alert("Erreur", "Le mot de passe doit contenir au moins 6 caractères.");
            return;
        }

        setLoading(true);
        try {
            const success = await register(name.trim(), email.trim(), password);
            if (success) {
                router.replace("/(tabs)");
            } else {
                Alert.alert("Erreur", "Un compte avec cet email existe déjà.");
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
                {/* Logo */}
                <View style={styles.logoSection}>
                    <View style={styles.logoCircle}>
                        <Ionicons name="leaf" size={36} color="#FFFFFF" />
                    </View>
                    <Text style={styles.appName}>EcoAction</Text>
                </View>

                {/* Form */}
                <View style={styles.form}>
                    <Text style={styles.title}>Créer un compte</Text>

                    <View style={styles.inputContainer}>
                        <Ionicons name="person-outline" size={20} color="#8E9AAF" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Nom complet"
                            placeholderTextColor="#B0BAC9"
                            value={name}
                            onChangeText={setName}
                        />
                    </View>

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

                    <View style={styles.inputContainer}>
                        <Ionicons name="shield-checkmark-outline" size={20} color="#8E9AAF" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Confirmer le mot de passe"
                            placeholderTextColor="#B0BAC9"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry={!showPassword}
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.button, loading && styles.buttonDisabled]}
                        onPress={handleRegister}
                        disabled={loading}
                        activeOpacity={0.8}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.buttonText}>Créer mon compte</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.linkButton}
                        onPress={() => router.back()}
                    >
                        <Text style={styles.linkText}>
                            Déjà un compte ?{" "}
                            <Text style={styles.linkTextBold}>Se connecter</Text>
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
        marginBottom: 32,
    },
    logoCircle: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: "#2ECC71",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12,
        shadowColor: "#2ECC71",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    appName: {
        fontSize: 28,
        fontWeight: "800",
        color: "#1A2B4A",
        letterSpacing: -0.5,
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
        backgroundColor: "#2ECC71",
        borderRadius: 14,
        height: 52,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 10,
        shadowColor: "#2ECC71",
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
