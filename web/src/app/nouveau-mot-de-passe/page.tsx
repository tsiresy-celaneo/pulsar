import { SetPassword } from "./set-password";

export default async function NewPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  return <SetPassword token={(await searchParams).token ?? ""} />;
}
