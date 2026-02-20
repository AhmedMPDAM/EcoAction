import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { User } from "../types";
import { fetchUsers, createUser } from "../api/client";
import { hashPassword, comparePassword } from "../utils/passwordUtils";

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<boolean>;
    register: (name: string, email: string, password: string) => Promise<boolean>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = "ecoaction_user";
export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Restore session from storage
    useEffect(() => {
        AsyncStorage.getItem(USER_STORAGE_KEY).then((stored) => {
            if (stored) {
                setUser(JSON.parse(stored) as User);
            }
            setIsLoading(false);
        });
    }, []);

    const login = useCallback(async (email: string, password: string): Promise<boolean> => {
        const users = await fetchUsers();
        const found = users.find((u) => u.email === email);

        if (found) {
            // Compare the provided password with the hashed password in the database
            const passwordMatch = await comparePassword(password, found.password);
            if (passwordMatch) {
                setUser(found);
                await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(found));
                return true;
            }
        }
        return false;
    }, []);

    const register = useCallback(
        async (name: string, email: string, password: string): Promise<boolean> => {
            const users = await fetchUsers();
            if (users.some((u) => u.email === email)) return false;

            // Hash the password before storing
            const hashedPassword = await hashPassword(password);

            const newUser = await createUser({
                name,
                email,
                password: hashedPassword,
                completedMissions: 0,
                joinedDate: new Date().toISOString().split("T")[0],
            });
            setUser(newUser);
            await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));
            return true;
        },
        []
    );

    const logout = useCallback(async () => {
        setUser(null);
        await AsyncStorage.removeItem(USER_STORAGE_KEY);
    }, []);

    const refreshUser = useCallback(async () => {
        if (!user) return;
        const users = await fetchUsers();
        const updated = users.find((u) => u.id === user.id);
        if (updated) {
            setUser(updated);
            await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updated));
        }
    }, [user]);

    return (
        <AuthContext.Provider
            value={{ user, isLoading, login, register, logout, refreshUser }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextType {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}
