import { QuestionIcon } from "@phosphor-icons/react";
import { Toast, ToastRegion, ToastTitle } from "@ui-sdk/react/toast";
import { useHydrated } from "../utils/useHydrated";

export default function Toaster() {
  const hydrated = useHydrated();

  if (!hydrated) {
    return null;
  }

  return (
    <ToastRegion side="bottom" align="end" className="toast-region">
      {(item) => (
        <Toast className="toast">
          {item.type === "info" && <QuestionIcon className="h-5 w-5 shrink-0" />}
          <ToastTitle />
        </Toast>
      )}
    </ToastRegion>
  );
}
