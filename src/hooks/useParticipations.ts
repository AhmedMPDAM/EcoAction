import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    fetchParticipations,
    createParticipation,
    deleteParticipation,
    fetchMissionById,
    updateMission,
} from "../api/client";
import { Participation, Mission } from "../types";
import { useAuth } from "../context/AuthContext";

export function useUserParticipations() {
    const { user } = useAuth();

    return useQuery<Participation[]>({
        queryKey: ["participations", user?.id],
        queryFn: async () => {
            const all = await fetchParticipations();
            return all.filter((p) => p.userId === user?.id);
        },
        staleTime: 1000 * 60 * 2,
        gcTime: 1000 * 60 * 15,
        enabled: !!user,
    });
}

export function useRegisterMission() {
    const queryClient = useQueryClient();
    const { user } = useAuth();

    return useMutation({
        mutationFn: async (missionId: string) => {
            // Create participation
            const participation = await createParticipation({
                userId: user!.id,
                missionId,
                registeredAt: new Date().toISOString().split("T")[0],
            });

            // Update mission registeredCount
            const mission = await fetchMissionById(missionId);
            await updateMission({
                ...mission,
                registeredCount: mission.registeredCount + 1,
            });

            return participation;
        },

        // ── Optimistic Update ──
        onMutate: async (missionId: string) => {
            // Cancel outgoing queries
            await queryClient.cancelQueries({ queryKey: ["missions"] });
            await queryClient.cancelQueries({ queryKey: ["participations", user?.id] });

            // Snapshot previous values
            const previousMissions = queryClient.getQueryData<Mission[]>(["missions"]);
            const previousParticipations = queryClient.getQueryData<Participation[]>([
                "participations",
                user?.id,
            ]);

            // Optimistically update the missions list
            queryClient.setQueryData<Mission[]>(["missions"], (old) =>
                old?.map((m) =>
                    m.id === missionId
                        ? { ...m, registeredCount: m.registeredCount + 1 }
                        : m
                )
            );

            // Optimistically add the participation
            const optimisticParticipation: Participation = {
                id: `temp-${Date.now()}`,
                userId: user!.id,
                missionId,
                registeredAt: new Date().toISOString().split("T")[0],
            };

            queryClient.setQueryData<Participation[]>(
                ["participations", user?.id],
                (old) => [...(old || []), optimisticParticipation]
            );

            return { previousMissions, previousParticipations };
        },

        // Rollback on error
        onError: (_err, _missionId, context) => {
            if (context?.previousMissions) {
                queryClient.setQueryData(["missions"], context.previousMissions);
            }
            if (context?.previousParticipations) {
                queryClient.setQueryData(
                    ["participations", user?.id],
                    context.previousParticipations
                );
            }
        },

        // Refetch after settle
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ["missions"] });
            queryClient.invalidateQueries({ queryKey: ["participations", user?.id] });
        },
    });
}

export function useCancelParticipation() {
    const queryClient = useQueryClient();
    const { user } = useAuth();

    return useMutation({
        mutationFn: async ({
            participationId,
            missionId,
        }: {
            participationId: string;
            missionId: string;
        }) => {
            await deleteParticipation(participationId);

            const mission = await fetchMissionById(missionId);
            await updateMission({
                ...mission,
                registeredCount: Math.max(0, mission.registeredCount - 1),
            });
        },

        // ── Optimistic Update ──
        onMutate: async ({ participationId, missionId }) => {
            await queryClient.cancelQueries({ queryKey: ["missions"] });
            await queryClient.cancelQueries({ queryKey: ["participations", user?.id] });

            const previousMissions = queryClient.getQueryData<Mission[]>(["missions"]);
            const previousParticipations = queryClient.getQueryData<Participation[]>([
                "participations",
                user?.id,
            ]);

            queryClient.setQueryData<Mission[]>(["missions"], (old) =>
                old?.map((m) =>
                    m.id === missionId
                        ? { ...m, registeredCount: Math.max(0, m.registeredCount - 1) }
                        : m
                )
            );

            queryClient.setQueryData<Participation[]>(
                ["participations", user?.id],
                (old) => old?.filter((p) => p.id !== participationId)
            );

            return { previousMissions, previousParticipations };
        },

        onError: (_err, _vars, context) => {
            if (context?.previousMissions) {
                queryClient.setQueryData(["missions"], context.previousMissions);
            }
            if (context?.previousParticipations) {
                queryClient.setQueryData(
                    ["participations", user?.id],
                    context.previousParticipations
                );
            }
        },

        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ["missions"] });
            queryClient.invalidateQueries({ queryKey: ["participations", user?.id] });
        },
    });
}
