import { ActionForm } from "@/components/action-form";
import { AuthCard, FormError } from "@/components/auth-card";
import { Field } from "@/components/field";
import { Label } from "@/components/ui/label";
import { openCandidateLink } from "@/domain/candidate-links";
import { DomainError } from "@/domain/errors";
import { formatSkills, LEVELS } from "@/domain/skill-rules";
import { skillsByCandidate } from "@/domain/skills";

export const dynamic = "force-dynamic";
export const metadata = { title: "Votre profil · CELANEO", robots: { index: false, follow: false } };

/** Page publique, sans session : elle ne montre et ne modifie que le candidat de son lien. */
export default async function CandidateLinkPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  let opened: Awaited<ReturnType<typeof openCandidateLink>>;
  try {
    opened = await openCandidateLink(token);
  } catch (error) {
    if (!(error instanceof DomainError)) throw error;
    return <AuthCard title="Lien indisponible" subtitle="Votre profil CELANEO"><FormError message={error.message} /></AuthCard>;
  }
  const { candidate } = opened;
  const skills = (await skillsByCandidate([candidate.id])).get(candidate.id) ?? [];
  return (
    <AuthCard title={`Bonjour ${candidate.firstName}`} subtitle="Complétez votre profil. Ce lien ne sert qu’une fois.">
      <ActionForm action="public/candidat" submit="Envoyer mon profil" className="grid gap-3">
        <input type="hidden" name="token" value={token} />
        <Field label="Téléphone" name="phone" type="tel" defaultValue={candidate.phone ?? ""} />
        <Field label="Ville" name="city" defaultValue={candidate.city ?? ""} />
        <Field label="TJM souhaité (€ HT)" name="targetRate" type="number" min={1} defaultValue={candidate.targetRate ?? ""} />
        <div className="grid gap-1.5">
          <Label htmlFor="summary">Présentation</Label>
          <textarea id="summary" name="summary" rows={4} maxLength={2000} defaultValue={candidate.summary ?? ""} className="rounded-lg border border-input bg-card px-2.5 py-2 text-sm" />
        </div>
        <Field label="Compétences" name="skills" required defaultValue={formatSkills(skills)} />
        <p className="text-xs text-muted-foreground">Un tag par compétence, avec son niveau après deux-points : {LEVELS.map((l) => l.key).join(", ")}. Exemple : Java:expert, Spring:confirme.</p>
      </ActionForm>
    </AuthCard>
  );
}
