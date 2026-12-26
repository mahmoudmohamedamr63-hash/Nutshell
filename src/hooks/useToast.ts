import { useCallback, useEffect, useRef, useState } from "react";

export type ToastVariant = "success" | "error" | "info";

interface ToastState {
  message: string;
  variant: ToastVariant;
  visible: boolean;
}

export type ShowToast = (message: string, variant?: ToastVariant) => void;

export function useToast(duration = 2800) {
  const [toast, setToast] = useState<ToastState>({ message: "", variant: "info", visible: false });
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const showToast = useCallback<ShowToast>(
    (message, variant = "info") => {
      setToast({ message, variant, visible: true });
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setToast((t) => ({ ...t, visible: false })), duration);
    },
    [duration]
  );

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return { toast, showToast };
}
