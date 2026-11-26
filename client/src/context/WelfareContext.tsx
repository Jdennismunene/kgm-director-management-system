import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

import type { WelfareCaseForm } from "../components/Welfare/RegisterWelfareCaseModal";
import type { WelfareAssistanceForm } from "../components/Welfare/RecordWelfareAssistanceModal";

// =====================================================
// ASSISTANCE RECORD TYPE
// =====================================================

export interface AssistanceRecord extends WelfareAssistanceForm {
  id: string;
}

// =====================================================
// WELFARE CASE TYPE
// =====================================================

export interface WelfareCase extends WelfareCaseForm {
  id: string;
  caseNumber: string;
  dateRegistered: string;
  amountGiven: number;
  assistanceRecords: AssistanceRecord[];
}

// =====================================================
// CONTEXT TYPE
// =====================================================

interface WelfareContextType {
  welfareCases: WelfareCase[];
  setWelfareCases: Dispatch<SetStateAction<WelfareCase[]>>;
}

// =====================================================
// CREATE CONTEXT
// =====================================================

const WelfareContext = createContext<WelfareContextType | undefined>(undefined);

// =====================================================
// WELFARE PROVIDER
// =====================================================

interface WelfareProviderProps {
  children: ReactNode;
}

export function WelfareProvider({ children }: WelfareProviderProps) {
  const [welfareCases, setWelfareCases] = useState<WelfareCase[]>([]);

  return (
    <WelfareContext.Provider value={{ welfareCases, setWelfareCases }}>
      {children}
    </WelfareContext.Provider>
  );
}

// =====================================================
// CUSTOM HOOK
// =====================================================

export function useWelfare() {
  const context = useContext(WelfareContext);

  if (!context) {
    throw new Error("useWelfare must be used within a WelfareProvider");
  }

  return context;
}
