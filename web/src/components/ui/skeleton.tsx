import { cn } from "cn";

/** Gabarit de chargement (maquette DS-SKELETON) ; l'animation s'arrête si le mouvement réduit est demandé. */
export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div aria-hidden data-slot="skeleton" className={cn("animate-pulse rounded-lg bg-muted motion-reduce:animate-none", className)} {...props} />;
}
