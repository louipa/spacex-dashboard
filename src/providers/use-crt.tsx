// https://kentcdodds.com/blog/how-to-use-react-context-effectively
import { createContext, Dispatch, useContext, useReducer } from "react";

interface CrtState {
  crt: boolean;
}

const initialState: CrtState = { crt: true };

type CrtAction = { type: "enable" | "disable" | "toggle" };

const CrtContext = createContext<{
  state: CrtState;
  dispatch: Dispatch<CrtAction>;
}>({ state: initialState, dispatch: () => {} });

function crtReducer(state: CrtState, action: CrtAction) {
  switch (action.type) {
    case "enable":
      return { crt: true };
    case "disable":
      return { crt: false };
    case "toggle":
      return { crt: !state.crt };
    default:
      throw new Error(`Invalid action: ${action.type}`);
  }
}

function CrtProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(crtReducer, initialState);
  const value = { state, dispatch };
  const crtClass = state.crt ? "crt-text-shadow crt-flicker" : "";
  return (
    <CrtContext.Provider value={value}>
      <div className={crtClass}>{children}</div>
      {state.crt && <div className="crt-scanlines"></div>}
    </CrtContext.Provider>
  );
}

function useCrt() {
  const context = useContext(CrtContext);

  if (context === undefined) {
    throw new Error("useCrt must be used within a CrtProvider");
  }
  return context;
}

export { CrtProvider, useCrt };
