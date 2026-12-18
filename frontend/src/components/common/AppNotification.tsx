import { toast } from "@/components/ui/toast";

type ToastType = "success" | "error" | "warning" | "info";

function formatToastTimestamp(date = new Date()): string {
  return date.toLocaleString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function showToast(
  title: string,
  description?: string,
  options?: { type?: ToastType; priority?: "low" | "high" },
) {
  const id = toast.add({
    title,
    description: description ?? formatToastTimestamp(),
    type: options?.type,
    priority: options?.priority,
  });

  return id;
}

export const notify = {
  success(title: string, description?: string) {
    return showToast(title, description, { type: "success" });
  },
  error(title: string, description?: string) {
    return showToast(title, description, {
      type: "error",
      priority: "high",
    });
  },
  warning(title: string, description?: string) {
    return showToast(title, description, { type: "warning" });
  },
  info(title: string, description?: string) {
    return showToast(title, description, { type: "info" });
  },
  dismiss(toastId?: string) {
    if (toastId) {
      toast.close(toastId);
    }
  },
};
