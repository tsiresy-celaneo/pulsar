"use client";

import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { isValidElement, useMemo, useState } from "react";
import { Empty } from "@/components/empty";
import { TONES, type Tone } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

/** Carte de contenu (maquette .card) : en-tête facultatif avec pastille d'icône, titre, sous-titre et action à droite. */
export function Block({ title, sub, icon, tone = "green", action, children }: { title?: string; sub?: string; icon?: React.ReactNode; tone?: Tone; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <Card>
      {title && (
        <div className="flex items-center gap-3 px-(--card-spacing)">
          {icon && <span className={`grid size-9 shrink-0 place-items-center rounded-[11px] ${TONES[tone]} [&_svg]:size-[18px]`} aria-hidden>{icon}</span>}
          <div className="min-w-0 flex-1">
            <CardTitle>{title}</CardTitle>
            {sub && <p className="text-[12.5px] font-medium text-muted-foreground">{sub}</p>}
          </div>
          {action}
        </div>
      )}
      <CardContent>{children}</CardContent>
    </Card>
  );
}

/** Texte lisible d'une cellule, pour la recherche et le tri. */
function textOf(node: React.ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join(" ");
  if (isValidElement(node)) return textOf((node.props as { children?: React.ReactNode }).children);
  return "";
}

const PAGE_SIZES = [10, 25, 50];
const collator = new Intl.Collator("fr", { numeric: true, sensitivity: "base" });

/** Tri par en-tête, recherche et pagination dès que la liste dépasse 10 lignes (sauf `plain`). */
export function DataTable({ head, rows, empty, plain }: { head: string[]; rows: { key: React.Key; cells: React.ReactNode[] }[]; empty: string; plain?: boolean }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ col: number; dir: 1 | -1 } | null>(null);
  const [size, setSize] = useState(10);
  const [page, setPage] = useState(0);
  const prepared = useMemo(() => rows.map((r) => ({ ...r, texts: r.cells.map(textOf) })), [rows]);

  if (rows.length === 0) return empty ? <Empty>{empty}</Empty> : null;

  const needle = query.trim().toLowerCase();
  let shown = needle ? prepared.filter((r) => r.texts.some((t) => t.toLowerCase().includes(needle))) : prepared;
  if (sort) shown = [...shown].sort((a, b) => sort.dir * collator.compare(a.texts[sort.col], b.texts[sort.col]));
  // `plain` : liste de longueur fixe (checklist), toujours affichée en entier.
  const long = !plain && rows.length > PAGE_SIZES[0];
  const pages = Math.max(1, Math.ceil(shown.length / size));
  const current = Math.min(page, pages - 1);
  const visible = long ? shown.slice(current * size, (current + 1) * size) : shown;

  const toggle = (col: number) => {
    setSort(sort?.col === col ? (sort.dir === 1 ? { col, dir: -1 } : null) : { col, dir: 1 });
    setPage(0);
  };

  return (
    <div className="grid gap-3">
      {long && (
        <div className="flex flex-wrap items-center gap-3">
          <Input aria-label="Filtrer le tableau" placeholder="Filtrer" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} className="max-w-xs" />
          <span className="text-muted-foreground" role="status">{shown.length} sur {rows.length}</span>
        </div>
      )}
      <Table className="[&_td]:whitespace-normal">
        <TableHeader>
          <TableRow>
            {head.map((h, col) => {
              const dir = sort?.col === col ? sort.dir : 0;
              return (
                <TableHead key={h} aria-sort={dir === 1 ? "ascending" : dir === -1 ? "descending" : "none"}>
                  <button type="button" onClick={() => toggle(col)} className="inline-flex items-center gap-1 uppercase">
                    {h}
                    {dir === 1 ? <ArrowUp className="size-3" aria-hidden /> : dir === -1 ? <ArrowDown className="size-3" aria-hidden /> : <ChevronsUpDown className="size-3 opacity-40" aria-hidden />}
                  </button>
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.length === 0 && <TableRow><TableCell colSpan={head.length} className="py-4 text-center text-muted-foreground">Aucun résultat. Modifiez le filtre.</TableCell></TableRow>}
          {visible.map((row) => (
            <TableRow key={row.key}>{row.cells.map((cell, i) => <TableCell key={head[i]}>{cell}</TableCell>)}</TableRow>
          ))}
        </TableBody>
      </Table>
      {long && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex items-center gap-2">
            Lignes par page
            <select value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(0); }} className="h-8 rounded-lg border border-input bg-card px-2">
              {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={current === 0} onClick={() => setPage(current - 1)}>Précédent</Button>
            <span>Page {current + 1} sur {pages}</span>
            <Button variant="outline" size="sm" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Suivant</Button>
          </div>
        </div>
      )}
    </div>
  );
}
