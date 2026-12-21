import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function Block({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <Card className="shadow-card">
      {title && <CardHeader><CardTitle className="text-[15px] font-extrabold">{title}</CardTitle></CardHeader>}
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export function DataTable({ head, rows, empty }: { head: string[]; rows: { key: React.Key; cells: React.ReactNode[] }[]; empty: string }) {
  if (rows.length === 0) return <p className="py-4 text-center text-muted-foreground">{empty}</p>;
  return (
    <Table className="[&_td]:whitespace-normal">
      <TableHeader><TableRow>{head.map((h) => <TableHead key={h}>{h}</TableHead>)}</TableRow></TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.key}>{row.cells.map((cell, i) => <TableCell key={head[i]}>{cell}</TableCell>)}</TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
