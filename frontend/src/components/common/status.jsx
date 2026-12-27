import { useTranslation } from "react-i18next";
import { translateMessage } from "@/config/messages";

const tones = {
  loading: "border border-outline bg-surface text-muted",
  error: "bg-error-surface text-error-text",
  success: "bg-success-surface text-success-text",
};

export function statusClasses(tone = "loading") {
  return `mb-4 rounded-control px-4 py-3 leading-normal [overflow-wrap:anywhere] ${tones[tone]}`;
}

export default function Status({ children, tone = "loading" }) {
  const { t } = useTranslation();
  return (
    <p
      className={statusClasses(tone)}
      role={tone === "error" ? "alert" : "status"}
    >
      {tone === "error" ? translateMessage(t, children) : children}
    </p>
  );
}
