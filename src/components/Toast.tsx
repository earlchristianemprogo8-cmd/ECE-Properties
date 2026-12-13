import { useEffect, useState } from "react";

interface ToastProps {
  message: string;
  type?: "success" | "info" | "warning" | "error";
  onDismiss: () => void;
  duration?: number;
}

const icons = { success: "✓", info: "ℹ", warning: "⚠", error: "✕" };
const styles = {
  success: "bg-[#D1FAE5] text-[#065F46] border-[#059669]",
  info: "bg-[#DBEAFE] text-[#1E40AF] border-[#3B82F6]",
  warning: "bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]",
  error: "bg-[#FEE2E2] text-[#991B1B] border-[#EF4444]",
};

export default function Toast({ message, type = "success", onDismiss, duration = 4000 }: ToastProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => { setVisible(false); setTimeout(onDismiss, 300); }, duration);
    return () => clearTimeout(t);
  }, [duration, onDismiss]);

  return (
    <div
      className={`fixed top-5 right-5 z-[100] flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg max-w-sm transition-all duration-300 ${styles[type]} ${visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"}`}
    >
      <span className="font-bold">{icons[type]}</span>
      <span className="text-sm font-medium flex-1">{message}</span>
      <button onClick={() => { setVisible(false); setTimeout(onDismiss, 300); }} className="opacity-60 hover:opacity-100 text-sm ml-1">✕</button>
    </div>
  );
}
