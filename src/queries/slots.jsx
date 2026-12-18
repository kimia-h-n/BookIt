import { useQuery } from "@tanstack/react-query";
import { getAvailableSlots } from "../../api/api";

export function useAvailableSlots(companyId, serviceId, date) {
    return useQuery({
        queryKey: ["availableSlots", companyId, serviceId, date],

        queryFn: () => getAvailableSlots(companyId, serviceId, date),

        enabled: !!companyId && !!serviceId && !!date
    });
}
