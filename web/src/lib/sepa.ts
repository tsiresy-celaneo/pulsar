/** Fichier de virements SEPA (pain.001). Montants HT + TVA 20 %. */
const xml = (s: string) => s.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);
const amount = (cents: number) => (cents / 100).toFixed(2);

export function sepaXml(at: Date, lines: { id: number; supplier: string; iban: string; invoiceNumber: string; cents: number }[]) {
  const total = amount(lines.reduce((s, l) => s + l.cents, 0));
  const id = `PULSAR-${at.getTime()}`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.03"><CstmrCdtTrfInitn>
<GrpHdr><MsgId>${id}</MsgId><CreDtTm>${at.toISOString()}</CreDtTm><NbOfTxs>${lines.length}</NbOfTxs><CtrlSum>${total}</CtrlSum><InitgPty><Nm>CELANEO TECH</Nm></InitgPty></GrpHdr>
<PmtInf><PmtInfId>${id}-1</PmtInfId><PmtMtd>TRF</PmtMtd><ReqdExctnDt>${at.toISOString().slice(0, 10)}</ReqdExctnDt><Dbtr><Nm>CELANEO TECH</Nm></Dbtr>
${lines.map((l) => `<CdtTrfTxInf><PmtId><EndToEndId>BAF-${l.id}</EndToEndId></PmtId><Amt><InstdAmt Ccy="EUR">${amount(l.cents)}</InstdAmt></Amt><Cdtr><Nm>${xml(l.supplier)}</Nm></Cdtr><CdtrAcct><Id><IBAN>${l.iban}</IBAN></Id></CdtrAcct><RmtInf><Ustrd>${xml(l.invoiceNumber)}</Ustrd></RmtInf></CdtTrfTxInf>`).join("\n")}
</PmtInf></CstmrCdtTrfInitn></Document>`;
}
