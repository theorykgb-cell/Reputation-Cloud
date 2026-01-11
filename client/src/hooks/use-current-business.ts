import { createContext, useContext } from "react";
import { useMyBusinesses } from "./use-business";
import { type Business } from "@shared/schema";

export interface BusinessContextType {
  business: Business | null;
  isLoading: boolean;
  refetch: () => void;
  setCurrentBusinessId: (id: number) => void;
  allBusinesses: Business[];
}

export const BusinessContext = createContext<BusinessContextType>({
  business: null,
  isLoading: true,
  refetch: () => {},
  setCurrentBusinessId: () => {},
  allBusinesses: [],
});

export function useCurrentBusiness() {
  return useContext(BusinessContext);
}

export function useCurrentBusinessId() {
  const { business } = useCurrentBusiness();
  return business?.id;
}
