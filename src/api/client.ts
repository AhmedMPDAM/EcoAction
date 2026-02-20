import { Mission, User, Participation, ApiError } from "../types";

// Change this based on your platform:
// - Web / iOS Simulator:  http://localhost:3001
// - Android Emulator:     http://10.0.2.2:3001
// - Physical device:      http://<your-ip>:3001
const BASE_URL = "http://192.168.100.13:3001";

async function request<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
        headers: { "Content-Type": "application/json" },
        ...options,
    });

    if (!res.ok) {
        const error: ApiError = {
            message: `Request failed: ${res.statusText}`,
            status: res.status,
        };
        throw error;
    }

    return res.json() as Promise<T>;
}

export function fetchMissions(): Promise<Mission[]> {
    return request<Mission[]>("/missions");
}

export function fetchMissionById(id: string): Promise<Mission> {
    return request<Mission>(`/missions/${id}`);
}

export function updateMission(mission: Mission): Promise<Mission> {
    return request<Mission>(`/missions/${mission.id}`, {
        method: "PUT",
        body: JSON.stringify(mission),
    });
}

export function fetchUsers(): Promise<User[]> {
    return request<User[]>("/users");
}

export function createUser(user: Omit<User, "id">): Promise<User> {
    return request<User>("/users", {
        method: "POST",
        body: JSON.stringify(user),
    });
}

export function updateUser(user: User): Promise<User> {
    return request<User>(`/users/${user.id}`, {
        method: "PUT",
        body: JSON.stringify(user),
    });
}
export function fetchParticipations(): Promise<Participation[]> {
    return request<Participation[]>("/participations");
}

export function createParticipation(
    data: Omit<Participation, "id">
): Promise<Participation> {
    return request<Participation>("/participations", {
        method: "POST",
        body: JSON.stringify(data),
    });
}

export function deleteParticipation(id: string): Promise<void> {
    return request<void>(`/participations/${id}`, { method: "DELETE" });
}
