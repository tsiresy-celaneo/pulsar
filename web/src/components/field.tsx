import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function Field({ label, name, ...props }: React.ComponentProps<typeof Input> & { label: string; name: string }) {
  return (
    <div className="grid content-start gap-1.5">
      <span className="flex gap-1"><Label htmlFor={name}>{label}</Label>{props.required && <span aria-hidden className="text-coral-ink">*</span>}</span>
      <Input id={name} name={name} {...props} />
    </div>
  );
}

/** Liste native : accessible et suffisante tant que les listes restent courtes. */
export function SelectField({ label, name, options, empty, ...props }: React.ComponentProps<"select"> & { label: string; name: string; options: [string | number, string][]; empty?: string }) {
  return (
    <div className="grid content-start gap-1.5">
      <span className="flex gap-1"><Label htmlFor={name}>{label}</Label>{props.required && <span aria-hidden className="text-coral-ink">*</span>}</span>
      <select id={name} name={name} className="h-8 rounded-lg border border-input bg-card px-2.5 text-sm" {...props}>
        {empty !== undefined && <option value="">{empty}</option>}
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </div>
  );
}
