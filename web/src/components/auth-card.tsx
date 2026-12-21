import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center bg-side p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <p className="text-[11px] font-extrabold tracking-widest text-green-ink uppercase">Pulsar · CELANEO TECH</p>
          <h1 className="text-2xl font-extrabold">{title}</h1>
          <p className="text-muted-foreground">{subtitle}</p>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </main>
  );
}

export function FormError({ message }: { message: string }) {
  return message ? (
    <p role="alert" className="rounded-lg bg-coral px-3 py-2 text-coral-ink">{message}</p>
  ) : null;
}
