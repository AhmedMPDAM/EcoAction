import { useQuery } from "@tanstack/react-query";
import { fetchMissions, fetchMissionById } from "../api/client";
import { Mission } from "../types";

export function useMissions() {
    return useQuery<Mission[]>({
        queryKey: ["missions"],
        queryFn: fetchMissions,
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 30,
    });
}

export function useMission(id: string) {
    return useQuery<Mission>({
        queryKey: ["missions", id],
        queryFn: () => fetchMissionById(id),
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 30,
        enabled: !!id,
    });
}
