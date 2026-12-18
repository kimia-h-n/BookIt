import { useQuery } from "@tanstack/react-query";
import * as api from "../../api/api";

export function useMyBookings(userId) {
    return useQuery({
        queryKey: ["bookings", userId],
        queryFn: api.getMyBookings,
        enabled: !!userId
    });
}