
import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "../../api/api";

export function useCreateBooking(userId) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: api.createBooking,

        onSuccess: (_, variables) => {
            return Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ["bookings", userId]
                }),

                queryClient.invalidateQueries({
                    queryKey: [
                        "availableSlots",
                        variables.companyId,
                        variables.serviceId,
                        variables.date
                    ]
                })
            ]);
        }
    });
}

export function useCancelBooking(userId) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ bookingId }) => api.cancelBooking(bookingId),

        onSuccess: async (_, variables) => {

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ["bookings", userId]
                }),
                queryClient.invalidateQueries({
                    queryKey: [
                        "availableSlots",
                        variables.companyId,
                        variables.serviceId,
                        variables.date
                    ]
                })
            ]);

        }
    });
}
