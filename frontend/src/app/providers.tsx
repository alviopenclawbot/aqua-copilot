"use client";

import { CopilotKit } from "@copilotkit/react-core/v2";
import { BACKEND_URL } from "@/lib/config";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CopilotKit runtimeUrl={BACKEND_URL} agent="default">
      {children}
    </CopilotKit>
  );
}
