import { redirect } from "next/navigation";

export default function SettingsPage() {
  // Redirect to agent settings by default
  redirect("/settings/agent");
}
