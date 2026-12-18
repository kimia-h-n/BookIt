import { useQuery } from "@tanstack/react-query";
import * as api from "../../api/api";

export function useCompanies() {
    return useQuery({
        queryKey: ["companies"],
        queryFn: api.getCompanies
    });
}