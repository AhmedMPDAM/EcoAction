export interface Mission {
    id: string;
    title: string;
    description: string;
    category: "beach_cleanup" | "tree_planting" | "zero_waste";
    date: string;
    location: string;
    totalSpots: number;
    registeredCount: number;
    imageUrl: string;
}

export interface User {
    id: string;
    name: string;
    email: string;
    password: string;
    completedMissions: number;
    joinedDate: string;
}

export interface Participation {
    id: string;
    userId: string;
    missionId: string;
    registeredAt: string;
}

export interface ApiError {
    message: string;
    status: number;
}

export const CATEGORY_LABELS: Record<Mission["category"], string> = {
    beach_cleanup: "Nettoyage de plages",
    tree_planting: "Plantation d'arbres",
    zero_waste: "Ateliers zéro déchet",
};

export const CATEGORY_COLORS: Record<Mission["category"], string> = {
    beach_cleanup: "#1B98E0",
    tree_planting: "#2ECC71",
    zero_waste: "#27AE60",
};
