import { Block, DataTable } from "@/components/data-table";
import { PageHeader, Pill } from "@/components/page-header";
import { listExtensionTokens } from "@/domain/extension";
import { allowedOrigins, TOKEN_DAYS, type TokenState } from "@/domain/extension-rules";
import { formatDate } from "@/lib/format";
import { requireAccess } from "@/lib/session";
import { TokenCreator, TokenRevoke } from "./token-forms";

const STATE: Record<TokenState, [tone: "green" | "slate" | "coral", label: string]> = { actif: ["green", "Actif"], expire: ["slate", "Expiré"], revoque: ["coral", "Révoqué"] };

export default async function ExtensionPage() {
  const user = await requireAccess("extension");
  const tokens = await listExtensionTokens(user.id);
  const configured = allowedOrigins().length > 0;
  return (
    <>
      <PageHeader eyebrow="Mon compte" title="Extension Chrome" sub="Capturez un profil depuis LinkedIn ou n’importe quelle page web vers Pulsar." />
      <div className="grid gap-4">
        <Block title="Connecter l’extension">
          <ol className="grid list-decimal gap-1 pl-5">
            <li>Installez l’extension (mode développeur, dossier <code>extension/</code> du dépôt) : voir le README.</li>
            <li>Dans son popup, saisissez l’adresse de Pulsar : <code data-testid="pulsar-url">{process.env.BETTER_AUTH_URL}</code></li>
            <li>Générez un jeton ci-dessous et collez-le dans le popup.</li>
          </ol>
          {!configured && <p role="alert" className="mt-3 rounded-lg bg-amber px-3 py-2 text-amber-ink">L’extension est désactivée : aucune origine n’est autorisée (variable EXTENSION_ORIGINS).</p>}
          <p className="mt-3 text-muted-foreground">Le jeton est personnel, valable pour les captures seulement (lead, candidat, rattachement à une société), avec vos droits. Il n’ouvre ni session ni écran. Seule son empreinte est conservée.</p>
        </Block>
        <Block title="Nouveau jeton"><TokenCreator days={TOKEN_DAYS.map((d): [number, string] => [d, `${d} jours`])} /></Block>
        <Block title="Mes jetons">
          <DataTable
            head={["Nom", "Début du jeton", "Créé le", "Expire le", "Dernier usage", "État", "Action"]}
            empty="Aucun jeton."
            rows={tokens.map((t) => {
              const [tone, label] = STATE[t.state];
              return {
                key: t.id,
                cells: [<b key="n">{t.label}</b>, <code key="p">{t.prefix}…</code>, formatDate(t.createdAt), formatDate(t.expiresAt), t.lastUsedAt ? formatDate(t.lastUsedAt) : "Jamais", <Pill key="s" tone={tone}>{label}</Pill>, t.state === "actif" ? <TokenRevoke key="a" id={t.id} label={t.label} /> : "—"],
              };
            })}
          />
        </Block>
      </div>
    </>
  );
}
