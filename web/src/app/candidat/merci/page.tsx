import { AuthCard } from "@/components/auth-card";

export const metadata = { title: "Merci · CELANEO", robots: { index: false, follow: false } };

export default function ThanksPage() {
  return <AuthCard title="Merci" subtitle="Votre profil a bien été enregistré."><p>Vous pouvez fermer cette page.</p></AuthCard>;
}
