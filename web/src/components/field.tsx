import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function Field({ label, name, id = name, ...props }: React.ComponentProps<typeof Input> & { label: string; name: string }) {
  return (
    <div className="grid content-start gap-1.5">
      <span className="flex gap-1"><Label htmlFor={id}>{label}</Label>{props.required && <span aria-hidden className="text-coral-ink">*</span>}</span>
      <Input id={id} name={name} {...props} />
    </div>
  );
}

/** Liste native : accessible et suffisante tant que les listes restent courtes. */
export function SelectField({ label, name, id = name, options, empty, ...props }: React.ComponentProps<"select"> & { label: string; name: string; options: [string | number, string][]; empty?: string }) {
  return (
    <div className="grid content-start gap-1.5">
      <span className="flex gap-1"><Label htmlFor={id}>{label}</Label>{props.required && <span aria-hidden className="text-coral-ink">*</span>}</span>
      <select id={id} name={name} className="h-10 rounded-xl border border-input bg-card px-3 text-[13.5px] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" {...props}>
        {empty !== undefined && <option value="">{empty}</option>}
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </div>
  );
}
