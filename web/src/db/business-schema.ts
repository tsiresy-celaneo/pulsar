import { boolean, date, doublePrecision, integer, jsonb, pgTable, real, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export const auditLog = pgTable("audit_log", {
  id: serial("id").primaryKey(),
  at: timestamp("at").defaultNow().notNull(),
  actorId: text("actor_id"),
  action: text("action").notNull(),
  object: text("object").notNull(),
  detail: jsonb("detail"),
});

export const company = pgTable(
  "company",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    siren: text("siren").unique(),
    country: text("country").default("France").notNull(),
    foreignId: text("foreign_id"),
    city: text("city"),
    domain: text("domain"),
  /** RG-FAC-04 : conditions de règlement. */
  paymentDays: integer("payment_days").default(45).notNull(),
  paymentTerms: text("payment_terms").default("fin_de_mois_a").notNull(),
  dunningPausedUntil: date("dunning_paused_until"),
  dunningPauseReason: text("dunning_pause_reason"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("company_foreign_uq").on(t.country, t.foreignId)],
);

export const contact = pgTable("contact", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => company.id),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  jobTitle: text("job_title"),
  email: text("email").unique(),
  phone: text("phone").unique(),
  /** URL de profil normalisée (extension Chrome), pour repérer un doublon. */
  profileUrl: text("profile_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const need = pgTable("need", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  companyId: integer("company_id").notNull().references(() => company.id),
  contactId: integer("contact_id").notNull().references(() => contact.id),
  ownerId: text("owner_id").notNull(),
  receivedAt: timestamp("received_at").notNull(),
  channel: text("channel").notNull(),
  description: text("description"),
  targetRate: integer("target_rate").notNull(),
  months: integer("months").notNull(),
  positions: integer("positions").default(1).notNull(),
  exclusive: boolean("exclusive").default(false).notNull(),
  /** Étape posée à la main : recu, qualifie ou perdu. Le reste se déduit des positionnements. */
  manualStage: text("manual_stage").default("recu").notNull(),
  lossReason: text("loss_reason"),
});

export const candidate = pgTable("candidate", {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  title: text("title").notNull(),
  email: text("email").unique(),
  phone: text("phone").unique(),
  city: text("city"),
  /** URL de profil normalisée (extension Chrome), pour repérer un doublon. */
  profileUrl: text("profile_url"),
  /** Noms des tags, recopiés de `candidate_skill` pour la recherche libre. */
  skills: text("skills").array().default([]).notNull(),
  summary: text("summary"),
  targetRate: integer("target_rate"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** Compétence d'un candidat, avec son niveau (1 débutant à 4 expert). */
export const candidateSkill = pgTable(
  "candidate_skill",
  {
    id: serial("id").primaryKey(),
    candidateId: integer("candidate_id").notNull().references(() => candidate.id, { onDelete: "cascade" }),
    tag: text("tag").notNull(),
    level: integer("level").notNull(),
  },
  (t) => [uniqueIndex("candidate_skill_unique").on(t.candidateId, t.tag)],
);

/** Tag exigé par un besoin, avec le niveau minimum attendu. */
export const needSkill = pgTable(
  "need_skill",
  {
    id: serial("id").primaryKey(),
    needId: integer("need_id").notNull().references(() => need.id, { onDelete: "cascade" }),
    tag: text("tag").notNull(),
    minLevel: integer("min_level").notNull(),
  },
  (t) => [uniqueIndex("need_skill_unique").on(t.needId, t.tag)],
);

/** Lien à usage unique : seul le hash du jeton est conservé. */
export const candidateLink = pgTable("candidate_link", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidate.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
});

export const positioning = pgTable(
  "positioning",
  {
    id: serial("id").primaryKey(),
    needId: integer("need_id").notNull().references(() => need.id),
    candidateId: integer("candidate_id").notNull().references(() => candidate.id),
    status: text("status").default("propose").notNull(),
    /** Première présentation au client : arrête le chrono des 48 h. */
    presentedAt: timestamp("presented_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  // RG-CRM-03 : un couple besoin + candidat est unique.
  (t) => [uniqueIndex("positioning_need_candidate_uq").on(t.needId, t.candidateId)],
);

export const contract = pgTable("contract", {
  id: serial("id").primaryKey(),
  number: text("number").notNull().unique(),
  positioningId: integer("positioning_id").notNull().unique().references(() => positioning.id),
  companyId: integer("company_id").notNull().references(() => company.id),
  /** Compte du consultant : c'est lui qui saisit le CRA. */
  consultantId: text("consultant_id"),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  rate: integer("rate").notNull(),
  capDays: integer("cap_days"),
  status: text("status").default("brouillon").notNull(),
  signedOn: date("signed_on"),
  questionnaireOk: boolean("questionnaire_ok").default(false).notNull(),
  /** Clause de frais : les dépenses sont-elles refacturées au client ? */
  expensesBillable: boolean("expenses_billable").default(false).notNull(),
});

export const amendment = pgTable(
  "amendment",
  {
    id: serial("id").primaryKey(),
    contractId: integer("contract_id").notNull().references(() => contract.id),
    rank: integer("rank").notNull(),
    effectiveDate: date("effective_date").notNull(),
    rate: integer("rate"),
    endDate: date("end_date"),
    capDays: integer("cap_days"),
    status: text("status").default("prevu").notNull(),
    createdBy: text("created_by").notNull(),
  },
  (t) => [uniqueIndex("amendment_rank_uq").on(t.contractId, t.rank)],
);

export const timesheet = pgTable(
  "timesheet",
  {
    id: serial("id").primaryKey(),
    contractId: integer("contract_id").notNull().references(() => contract.id),
    month: text("month").notNull(),
    version: integer("version").default(1).notNull(),
    status: text("status").default("brouillon").notNull(),
    /** { "2026-10-01": 1, "2026-10-02": 0.5 } */
    days: jsonb("days").$type<Record<string, number>>().notNull(),
    anomalies: text("anomalies").array().default([]).notNull(),
    /** Motif du dernier refus ou de la correction. */
    note: text("note"),
    submittedAt: timestamp("submitted_at"),
  },
  (t) => [uniqueIndex("timesheet_version_uq").on(t.contractId, t.month, t.version)],
);

export type InvoiceLine = { label: string; days: number; rate: number; amount: number };

export const preInvoice = pgTable(
  "pre_invoice",
  {
    id: serial("id").primaryKey(),
    contractId: integer("contract_id").notNull().references(() => contract.id),
    month: text("month").notNull(),
    lines: jsonb("lines").$type<InvoiceLine[]>().notNull(),
    /** Montant HT en euros. */
    total: integer("total").notNull(),
    lostDays: real("lost_days").default(0).notNull(),
    status: text("status").default("prete").notNull(),
    pennylaneNumber: text("pennylane_number"),
    pennylaneAmount: doublePrecision("pennylane_amount"),
    issuedOn: date("issued_on"),
    dueOn: date("due_on"),
    /** Frais refacturés, en centimes, hors chiffre d'affaires. */
    expensesCents: integer("expenses_cents").default(0).notNull(),
  },
  (t) => [uniqueIndex("pre_invoice_month_uq").on(t.contractId, t.month)],
);

/** RG-RECT-01 : écart né d'une correction après pré-facturation, reporté sur la suivante. */
export const adjustment = pgTable("adjustment", {
  id: serial("id").primaryKey(),
  contractId: integer("contract_id").notNull().references(() => contract.id),
  sourceMonth: text("source_month").notNull(),
  days: real("days").notNull(),
  amount: integer("amount").notNull(),
  appliedTo: integer("applied_to").references(() => preInvoice.id),
});

/** Organigramme daté (RG-SEC-02, RG-SEC-04) : qui dépend de qui, sur quelle période. */
export const reporting = pgTable("reporting", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  managerId: text("manager_id").notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date"),
});

/** RG-MAIL-01 : tout email est enregistré avant envoi. */
export const email = pgTable("email", {
  id: serial("id").primaryKey(),
  at: timestamp("at").defaultNow().notNull(),
  recipient: text("recipient").notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  link: text("link").notNull(),
});

export const employee = pgTable("employee", {
  userId: text("user_id").primaryKey(),
  nationality: text("nationality").default("France").notNull(),
  /** Dérogation ADV datée à un dossier incomplet (60 jours maximum). */
  waiverUntil: date("waiver_until"),
  waiverReason: text("waiver_reason"),
});

/** RG-DOC-07 : chaque dépôt est une nouvelle version, rien n'est supprimé. */
export const document = pgTable("document", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  type: text("type").notNull(),
  issuedOn: date("issued_on").notNull(),
  expiresOn: date("expires_on"),
  fileName: text("file_name").notNull(),
  storedName: text("stored_name").notNull(),
  status: text("status").default("recue").notNull(),
  refusalReason: text("refusal_reason"),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

export const leave = pgTable("leave", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  type: text("type").notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  status: text("status").default("demande").notNull(),
  refusalReason: text("refusal_reason"),
  decidedBy: text("decided_by"),
  decidedAt: timestamp("decided_at"),
  /** Justificatif (arrêt de travail). */
  storedName: text("stored_name"),
  /** D61 : saisi à la main dans PayFit par l'ADV. */
  reportedAt: timestamp("reported_at"),
});

export const expense = pgTable("expense", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  contractId: integer("contract_id"),
  spentOn: date("spent_on").notNull(),
  category: text("category").notNull(),
  /** Montants en centimes. */
  ttcCents: integer("ttc_cents").notNull(),
  vatCents: integer("vat_cents").notNull(),
  km: integer("km"),
  storedName: text("stored_name"),
  billable: boolean("billable").default(false).notNull(),
  status: text("status").default("soumise").notNull(),
  refusalReason: text("refusal_reason"),
  decidedBy: text("decided_by"),
  preInvoiceId: integer("pre_invoice_id"),
});

/** RG-RECT-01 : régularisation à saisir à la main dans PayFit ou chez Edenred. */
export const rectification = pgTable("rectification", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  month: text("month").notNull(),
  kind: text("kind").notNull(),
  delta: real("delta").notNull(),
  status: text("status").default("a_faire").notNull(),
  doneBy: text("done_by"),
});

export const payrollEntry = pgTable(
  "payroll_entry",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    month: text("month").notNull(),
    vouchers: integer("vouchers").notNull(),
    expensesCents: integer("expenses_cents").notNull(),
    commissionCents: integer("commission_cents").default(0).notNull(),
    enteredAt: timestamp("entered_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("payroll_entry_uq").on(t.userId, t.month)],
);

/** Encaissements lus dans Pennylane (simulés). Montants TTC en centimes. */
export const payment = pgTable("payment", {
  id: serial("id").primaryKey(),
  preInvoiceId: integer("pre_invoice_id").notNull().references(() => preInvoice.id),
  paidOn: date("paid_on").notNull(),
  amountCents: integer("amount_cents").notNull(),
});

export const reminder = pgTable(
  "reminder",
  {
    id: serial("id").primaryKey(),
    preInvoiceId: integer("pre_invoice_id").notNull().references(() => preInvoice.id),
    level: text("level").notNull(),
    sentOn: date("sent_on").notNull(),
  },
  (t) => [uniqueIndex("reminder_level_uq").on(t.preInvoiceId, t.level)],
);

export const supplier = pgTable("supplier", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  siret: text("siret").notNull().unique(),
  iban: text("iban").notNull(),
  /** Compte du freelance sur le portail. */
  userId: text("user_id").notNull().unique(),
});

export const supplierContract = pgTable("supplier_contract", {
  id: serial("id").primaryKey(),
  contractId: integer("contract_id").notNull().unique().references(() => contract.id),
  supplierId: integer("supplier_id").notNull().references(() => supplier.id),
  buyRate: integer("buy_rate").notNull(),
  payWhenPaid: boolean("pay_when_paid").default(false).notNull(),
});

/** Attestations de vigilance (RG-CONF-02, RG-DOC-06). */
export const vigilance = pgTable("vigilance", {
  id: serial("id").primaryKey(),
  supplierId: integer("supplier_id").notNull().references(() => supplier.id),
  type: text("type").notNull(),
  issuedOn: date("issued_on").notNull(),
  verificationCode: text("verification_code"),
  verified: boolean("verified").default(false).notNull(),
});

/** RG-REL-02 : bon à facturer, jamais une facture. Montants HT en centimes. */
export const purchaseOrder = pgTable(
  "purchase_order",
  {
    id: serial("id").primaryKey(),
    contractId: integer("contract_id").notNull().references(() => contract.id),
    month: text("month").notNull(),
    days: real("days").notNull(),
    amountCents: integer("amount_cents").notNull(),
    /** RG-REL-01 : écart de correction à reporter sur le bon suivant. */
    pendingDays: real("pending_days").default(0).notNull(),
    invoiceNumber: text("invoice_number"),
    invoiceCents: integer("invoice_cents"),
    paidOn: date("paid_on"),
  },
  (t) => [uniqueIndex("purchase_order_uq").on(t.contractId, t.month)],
);

/** Activité Solution (forfait). Aucune marge n'y est calculée (D18). */
export const offer = pgTable("offer", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  floorPrice: integer("floor_price").notNull(),
  targetPrice: integer("target_price").notNull(),
});

export const deal = pgTable("deal", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  companyId: integer("company_id").notNull().references(() => company.id),
  contactId: integer("contact_id").notNull().references(() => contact.id),
  ownerId: text("owner_id").notNull(),
  offerId: integer("offer_id").references(() => offer.id),
  amount: integer("amount").notNull(),
  discount: integer("discount").default(0).notNull(),
  discountApprovedBy: text("discount_approved_by"),
  pain: text("pain"),
  stage: text("stage").default("rdv").notNull(),
  lossReason: text("loss_reason"),
  /** Code affaire SOL-AAAA-NNNN, rappelé dans Pennylane. */
  code: text("code").unique(),
  signedOn: date("signed_on"),
  /** Fiche contrat détaillée (affaire signée). */
  startOn: date("start_on"),
  endOn: date("end_on"),
  paymentDays: integer("payment_days").default(30).notNull(),
  scopeNote: text("scope_note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** Jalon de facturation d'une affaire signée ; montant en euros HT. */
export const milestone = pgTable("milestone", {
  id: serial("id").primaryKey(),
  dealId: integer("deal_id").notNull().references(() => deal.id),
  label: text("label").notNull(),
  amount: integer("amount").notNull(),
  dueOn: date("due_on").notNull(),
  status: text("status").default("prevu").notNull(),
  reachedOn: date("reached_on"),
});

/** Facture Pennylane (simulée) d'un jalon : une seule par jalon. */
export const solutionInvoice = pgTable("solution_invoice", {
  id: serial("id").primaryKey(),
  milestoneId: integer("milestone_id").notNull().unique().references(() => milestone.id),
  number: text("number").notNull().unique(),
  issuedOn: date("issued_on").notNull(),
  dueOn: date("due_on").notNull(),
  amount: integer("amount").notNull(),
  paidOn: date("paid_on"),
});

export const solutionIncident = pgTable("solution_incident", {
  id: serial("id").primaryKey(),
  dealId: integer("deal_id").notNull().references(() => deal.id),
  title: text("title").notNull(),
  plan: text("plan"),
  status: text("status").default("ouvert").notNull(),
  openedOn: date("opened_on").notNull(),
});

export const callList = pgTable("call_list", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  assigneeId: text("assignee_id").notNull(),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const prospect = pgTable(
  "prospect",
  {
    id: serial("id").primaryKey(),
    listId: integer("list_id").notNull().references(() => callList.id),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    jobTitle: text("job_title"),
    companyName: text("company_name").notNull(),
    phone: text("phone").notNull(),
    email: text("email"),
    urgent: boolean("urgent").default(false).notNull(),
    /** Dernière issue d'appel ; null tant qu'il n'a pas été appelé. */
    outcome: text("outcome"),
    calls: integer("calls").default(0).notNull(),
    lastCallAt: timestamp("last_call_at"),
    notes: text("notes"),
  },
  (t) => [uniqueIndex("prospect_list_phone_uq").on(t.listId, t.phone)],
);

export const lead = pgTable("lead", {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  companyName: text("company_name").notNull(),
  phone: text("phone"),
  email: text("email"),
  source: text("source").notNull(),
  message: text("message"),
  status: text("status").default("a_traiter").notNull(),
  /** URL de profil normalisée (extension Chrome), pour repérer un doublon. */
  profileUrl: text("profile_url"),
  receivedAt: timestamp("received_at").defaultNow().notNull(),
});

/** Plan de commission daté (RG-VAR-15). */
export const commissionPlan = pgTable("commission_plan", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  startDate: date("start_date").notNull(),
  /** RG-VAR-14 : sous ce taux de marge, la mission ne génère aucune commission. */
  minMargin: real("min_margin").default(0).notNull(),
  tiers: jsonb("tiers").$type<{ from: number; rate: number }[]>().notNull(),
});

export const commission = pgTable("commission", {
  id: serial("id").primaryKey(),
  preInvoiceId: integer("pre_invoice_id").notNull().unique().references(() => preInvoice.id),
  userId: text("user_id").notNull(),
  amountCents: integer("amount_cents").notNull(),
  validatedBy: text("validated_by").notNull(),
  validatedAt: timestamp("validated_at").defaultNow().notNull(),
  /** Saisie dans PayFit avec ce récapitulatif. */
  payrollEntryId: integer("payroll_entry_id"),
});

export const incident = pgTable("incident", {
  id: serial("id").primaryKey(),
  contractId: integer("contract_id").notNull().references(() => contract.id),
  title: text("title").notNull(),
  plan: text("plan"),
  status: text("status").default("ouvert").notNull(),
  openedOn: date("opened_on").notNull(),
});

export const equipment = pgTable("equipment", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  serialNumber: text("serial_number").notNull().unique(),
  holderId: text("holder_id"),
  lentOn: date("lent_on"),
  warrantyUntil: date("warranty_until"),
});

export const deadline = pgTable("deadline", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  type: text("type").notNull(),
  dueOn: date("due_on").notNull(),
  doneBy: text("done_by"),
  doneOn: date("done_on"),
});

/** Paramètre chiffré modifié ; sans ligne, la valeur par défaut du code s'applique. */
export const setting = pgTable("setting", {
  key: text("key").primaryKey(),
  value: doublePrecision("value").notNull(),
  updatedBy: text("updated_by").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

/** Historique daté : jamais modifié ni supprimé. */
export const settingHistory = pgTable("setting_history", {
  id: serial("id").primaryKey(),
  key: text("key").notNull(),
  oldValue: doublePrecision("old_value").notNull(),
  newValue: doublePrecision("new_value").notNull(),
  changedBy: text("changed_by").notNull(),
  changedAt: timestamp("changed_at").defaultNow().notNull(),
});

/** Valeur d'un référentiel. `code` est ce que stockent les dossiers ; `label` se renomme librement ; on désactive, on ne supprime pas. */
export const refItem = pgTable("ref_item", {
  id: serial("id").primaryKey(),
  list: text("list").notNull(),
  code: text("code").notNull(),
  label: text("label").notNull(),
  active: boolean("active").default(true).notNull(),
  position: integer("position").notNull(),
}, (t) => [uniqueIndex("ref_item_list_code").on(t.list, t.code)]);

/** Budget annuel : un montant en centimes par poste et par mois (1 à 12). */
export const budgetLine = pgTable("budget_line", {
  id: serial("id").primaryKey(),
  year: integer("year").notNull(),
  post: text("post").notNull(),
  month: integer("month").notNull(),
  amountCents: integer("amount_cents").notNull(),
  updatedBy: text("updated_by").notNull(),
}, (t) => [uniqueIndex("budget_line_uq").on(t.year, t.post, t.month)]);

/** Objectif annuel par indicateur de statistiques (F-106). `target` dans l'unité de l'indicateur : centimes ou nombre. */
export const objective = pgTable("objective", {
  id: serial("id").primaryKey(),
  metric: text("metric").notNull(),
  year: integer("year").notNull(),
  target: doublePrecision("target").notNull(),
  updatedBy: text("updated_by").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (t) => [uniqueIndex("objective_uq").on(t.metric, t.year)]);

/** Charge fixe récurrente (loyer, assurances...) : montant mensuel HT en centimes, de `fromMonth` à `toMonth` inclus (sans fin si vide). */
export const fixedCharge = pgTable("fixed_charge", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  amountCents: integer("amount_cents").notNull(),
  fromMonth: text("from_month").notNull(),
  toMonth: text("to_month"),
  createdBy: text("created_by").notNull(),
});

/** Document réglementaire de la société : chaque dépôt est une version, rien n'est supprimé ; la dernière version d'un type est « en vigueur ». */
export const companyDocument = pgTable("company_document", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  issuedOn: date("issued_on").notNull(),
  expiresOn: date("expires_on"),
  fileName: text("file_name").notNull(),
  storedName: text("stored_name").notNull(),
  uploadedBy: text("uploaded_by").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

/** Messagerie interne : un fil n'est visible que de ses participants (lignes de `thread_participant`). */
export const thread = pgTable("thread", {
  id: serial("id").primaryKey(),
  subject: text("subject").notNull(),
  createdBy: text("created_by").notNull(),
  /** Lien facultatif vers une entité : besoin, contrat ou candidat. */
  entityType: text("entity_type"),
  entityId: integer("entity_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** `lastReadId` : dernier message lu par ce participant (0 = rien lu). */
export const threadParticipant = pgTable("thread_participant", {
  threadId: integer("thread_id").notNull().references(() => thread.id),
  userId: text("user_id").notNull(),
  lastReadId: integer("last_read_id").default(0).notNull(),
}, (t) => [uniqueIndex("thread_participant_uq").on(t.threadId, t.userId)]);

export const threadMessage = pgTable("thread_message", {
  id: serial("id").primaryKey(),
  threadId: integer("thread_id").notNull().references(() => thread.id),
  authorId: text("author_id").notNull(),
  body: text("body").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** Modèle de la checklist d'onboarding : une ligne par étape modifiée (1 à 15) ; sans ligne, la valeur par défaut du code. */
export const onboardingTemplateStep = pgTable("onboarding_template_step", {
  position: integer("position").primaryKey(),
  label: text("label").notNull(),
  owner: text("owner").notNull(),
  /** Échéance en jours par rapport à la date d'arrivée (négatif = avant). */
  dueOffsetDays: integer("due_offset_days").notNull(),
  blocking: boolean("blocking").notNull(),
  /** Pièce du dossier salarié, ou « dossier » (complet), que l'étape exige. */
  link: text("link"),
});

export const onboarding = pgTable("onboarding", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  arrivalOn: date("arrival_on").notNull(),
  managerId: text("manager_id"),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedOn: date("completed_on"),
});

/** Copie figée du modèle à la création : modifier le modèle ne touche pas un onboarding en cours. */
export const onboardingStep = pgTable("onboarding_step", {
  id: serial("id").primaryKey(),
  onboardingId: integer("onboarding_id").notNull().references(() => onboarding.id),
  position: integer("position").notNull(),
  label: text("label").notNull(),
  owner: text("owner").notNull(),
  dueOn: date("due_on").notNull(),
  blocking: boolean("blocking").notNull(),
  link: text("link"),
  status: text("status").default("a_faire").notNull(),
  doneOn: date("done_on"),
  doneBy: text("done_by"),
}, (t) => [uniqueIndex("onboarding_step_uq").on(t.onboardingId, t.position)]);

/** Fiche de personnel : emploi, contrat, quotité et dates d'entrée et de sortie. Source de l'effectif et du registre unique du personnel. */
export const staffRecord = pgTable("staff_record", {
  userId: text("user_id").primaryKey(),
  jobTitle: text("job_title").notNull(),
  contractType: text("contract_type").notNull(),
  /** Quotité en pourcentage (80 = 80 % d'un temps plein). */
  fte: integer("fte").default(100).notNull(),
  college: text("college").default("etam").notNull(),
  entryOn: date("entry_on").notNull(),
  /** Dernier jour de présence, inclus. */
  exitOn: date("exit_on"),
  updatedBy: text("updated_by").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

/** Élection du CSE : un cycle (protocole, candidatures, tours, PV) et la durée du mandat des élus. */
export const election = pgTable("election", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  firstRoundOn: date("first_round_on").notNull(),
  secondRoundOn: date("second_round_on"),
  mandateYears: integer("mandate_years").default(4).notNull(),
  /** Proclamation des résultats : démarre le mandat. */
  proclaimedOn: date("proclaimed_on"),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** Étape du calendrier électoral ; le protocole et le PV peuvent porter un fichier. */
export const electionStep = pgTable("election_step", {
  id: serial("id").primaryKey(),
  electionId: integer("election_id").notNull().references(() => election.id),
  kind: text("kind").notNull(),
  label: text("label").notNull(),
  dueOn: date("due_on").notNull(),
  doneOn: date("done_on"),
  doneBy: text("done_by"),
  fileName: text("file_name"),
  storedName: text("stored_name"),
}, (t) => [uniqueIndex("election_step_uq").on(t.electionId, t.kind)]);

export const electionCandidate = pgTable("election_candidate", {
  id: serial("id").primaryKey(),
  electionId: integer("election_id").notNull().references(() => election.id),
  userId: text("user_id").notNull(),
  college: text("college").notNull(),
  listName: text("list_name").notNull(),
  /** Vide avant le résultat ; sinon titulaire, suppleant ou non_elu. */
  outcome: text("outcome"),
  createdBy: text("created_by").notNull(),
}, (t) => [uniqueIndex("election_candidate_uq").on(t.electionId, t.userId)]);

/** Réunion du CSE : ordre du jour avant, compte rendu déposé après. */
export const cseMeeting = pgTable("cse_meeting", {
  id: serial("id").primaryKey(),
  heldOn: date("held_on").notNull(),
  kind: text("kind").default("ordinaire").notNull(),
  place: text("place").notNull(),
  agenda: text("agenda").notNull(),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** Chaque dépôt est une version du compte rendu, la dernière fait foi ; rien n'est supprimé. */
export const cseMinutes = pgTable("cse_minutes", {
  id: serial("id").primaryKey(),
  meetingId: integer("meeting_id").notNull().references(() => cseMeeting.id),
  fileName: text("file_name").notNull(),
  storedName: text("stored_name").notNull(),
  uploadedBy: text("uploaded_by").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

/** Registre des accidents du travail : on ajoute, on ne modifie ni ne supprime. */
export const workAccident = pgTable("work_accident", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  occurredOn: date("occurred_on").notNull(),
  place: text("place").notNull(),
  description: text("description").notNull(),
  /** Jours d'arrêt de travail ; 0 = accident bénin. */
  daysOff: integer("days_off").default(0).notNull(),
  /** Déclaration à la CPAM. */
  declaredOn: date("declared_on"),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** Registre des mises en demeure reçues (inspection du travail, URSSAF...) : la réponse la clôt. */
export const formalNotice = pgTable("formal_notice", {
  id: serial("id").primaryKey(),
  authority: text("authority").notNull(),
  receivedOn: date("received_on").notNull(),
  subject: text("subject").notNull(),
  deadlineOn: date("deadline_on").notNull(),
  respondedOn: date("responded_on"),
  response: text("response"),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** Somme versée à un tiers non salarié (apporteur, honoraires, commission) : alimente le DAS2 avec les règlements des freelances. Montant TTC en centimes. */
export const thirdPartyPayment = pgTable("third_party_payment", {
  id: serial("id").primaryKey(),
  beneficiary: text("beneficiary").notNull(),
  siret: text("siret"),
  nature: text("nature").notNull(),
  paidOn: date("paid_on").notNull(),
  amountCents: integer("amount_cents").notNull(),
  reference: text("reference"),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** Clôture d'une période (mois ou année) : tant qu'elle est close, les écritures datées dedans sont refusées. Une réouverture garde la trace (qui, quand, pourquoi). */
export const periodClose = pgTable("period_close", {
  id: serial("id").primaryKey(),
  kind: text("kind").notNull(),
  /** "AAAA-MM" pour un mois, "AAAA" pour une année. */
  period: text("period").notNull(),
  closed: boolean("closed").default(true).notNull(),
  closedBy: text("closed_by").notNull(),
  closedAt: timestamp("closed_at").defaultNow().notNull(),
  reopenedBy: text("reopened_by"),
  reopenedAt: timestamp("reopened_at"),
  reopenReason: text("reopen_reason"),
}, (t) => [uniqueIndex("period_close_uq").on(t.kind, t.period)]);

/** Point de la checklist de clôture confirmé à la main. */
export const closeCheck = pgTable("close_check", {
  id: serial("id").primaryKey(),
  kind: text("kind").notNull(),
  period: text("period").notNull(),
  key: text("key").notNull(),
  doneBy: text("done_by").notNull(),
  doneAt: timestamp("done_at").defaultNow().notNull(),
}, (t) => [uniqueIndex("close_check_uq").on(t.kind, t.period, t.key)]);

/** Journal des exports de contrôle (URSSAF, inspection) : qui, pour quelle autorité et quel courrier, quoi, empreinte de l'archive conservée. */
export const controlExport = pgTable("control_export", {
  id: serial("id").primaryKey(),
  requestedBy: text("requested_by").notNull(),
  authority: text("authority").notNull(),
  reference: text("reference").notNull(),
  year: integer("year").notNull(),
  items: jsonb("items").$type<string[]>().notNull(),
  fileCount: integer("file_count").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  sha256: text("sha256").notNull(),
  storedName: text("stored_name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** Appel à l'assistant IA (journal d'usage) : jamais le contenu, seulement la tâche, l'issue et les volumes. `day` sert au plafond quotidien. */
export const aiUsage = pgTable("ai_usage", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  day: date("day").notNull(),
  at: timestamp("at").notNull(),
  task: text("task").notNull(),
  /** ok, refuse (garde-fou ou droits : ne compte pas dans le plafond). */
  status: text("status").notNull(),
  provider: text("provider").notNull(),
  inputChars: integer("input_chars").default(0).notNull(),
  outputChars: integer("output_chars").default(0).notNull(),
  /** utile ou pas_utile, posé par l'utilisateur. */
  feedback: text("feedback"),
});

/** Historique de la conversation avec l'assistant : propre à chaque utilisateur. */
export const aiMessage = pgTable("ai_message", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  sources: jsonb("sources").$type<{ label: string; href: string }[]>().default([]).notNull(),
  usageId: integer("usage_id"),
  createdAt: timestamp("created_at").notNull(),
});

/** Jeton personnel de l'extension Chrome : seul l'empreinte SHA-256 est conservée, le jeton n'est montré qu'une fois. */
export const extensionToken = pgTable("extension_token", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  label: text("label").notNull(),
  /** Début du jeton, affiché pour le reconnaître (jamais suffisant pour l'utiliser). */
  prefix: text("prefix").notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  revokedAt: timestamp("revoked_at"),
  lastUsedAt: timestamp("last_used_at"),
});

/** Journal des appels aux connecteurs : service, opération, durée, issue. Jamais de donnée personnelle ni de secret (message d'erreur nettoyé et tronqué). */
export const integrationCall = pgTable("integration_call", {
  id: serial("id").primaryKey(),
  at: timestamp("at").defaultNow().notNull(),
  service: text("service").notNull(),
  operation: text("operation").notNull(),
  /** sim ou live. */
  provider: text("provider").notNull(),
  /** ok, erreur ou refuse (connecteur coupé, circuit ouvert). */
  status: text("status").notNull(),
  durationMs: integer("duration_ms").notNull(),
  error: text("error"),
  /** Référence métier neutre, ex. « milestone:12 ». */
  ref: text("ref"),
});

/** Envois à renvoyer : une panne d'un tiers ne bloque pas le flux métier, l'envoi attend ici (état a_renvoyer) jusqu'au renvoi manuel. */
export const integrationOutbox = pgTable("integration_outbox", {
  id: serial("id").primaryKey(),
  service: text("service").notNull(),
  operation: text("operation").notNull(),
  /** Données nécessaires au renvoi ; vidées une fois l'envoi réussi. */
  payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
  /** Même clé à chaque tentative : le tiers dédoublonne. */
  idempotencyKey: text("idempotency_key").notNull().unique(),
  /** a_renvoyer, en_cours (réservé le temps d'un renvoi), envoye. */
  status: text("status").default("a_renvoyer").notNull(),
  attempts: integer("attempts").default(0).notNull(),
  lastError: text("last_error"),
  ref: text("ref"),
  createdBy: text("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

/** Événements entrants des tiers (webhooks) : (service, eventId) unique, ce qui rend le rejeu idempotent. */
export const webhookEvent = pgTable("webhook_event", {
  id: serial("id").primaryKey(),
  service: text("service").notNull(),
  eventId: text("event_id").notNull(),
  type: text("type").notNull(),
  receivedAt: timestamp("received_at").defaultNow().notNull(),
}, (t) => [uniqueIndex("webhook_event_uq").on(t.service, t.eventId)]);

/** Envoi d'un contrat ou d'un avenant en signature (Zoho Sign) et dernier état connu. */
export const signatureRequest = pgTable("signature_request", {
  id: serial("id").primaryKey(),
  contractId: integer("contract_id").notNull().references(() => contract.id),
  amendmentId: integer("amendment_id").references(() => amendment.id),
  documentName: text("document_name").notNull(),
  signerName: text("signer_name").notNull(),
  signerEmail: text("signer_email").notNull(),
  /** Identifiant chez Zoho Sign, connu une fois la demande envoyée. */
  requestId: text("request_id"),
  /** a_envoyer (en attente de renvoi), envoye, signe, refuse, expire. */
  status: text("status").default("a_envoyer").notNull(),
  idempotencyKey: text("idempotency_key").notNull().unique(),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

/** Compte rendu de réunion (Read AI) rattaché à une société et, si connu, à un besoin. */
export const meetingReport = pgTable("meeting_report", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => company.id),
  needId: integer("need_id").references(() => need.id),
  meetingRef: text("meeting_ref").notNull(),
  title: text("title").notNull(),
  heldAt: text("held_at").notNull(),
  summary: text("summary").notNull(),
  actionItems: jsonb("action_items").$type<string[]>().default([]).notNull(),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [uniqueIndex("meeting_report_uq").on(t.companyId, t.meetingRef)]);

/** Appels importés d'Aircall dans le journal d'une liste de prospection ; l'identifiant Aircall évite tout doublon. */
export const aircallCall = pgTable("aircall_call", {
  id: serial("id").primaryKey(),
  prospectId: integer("prospect_id").notNull().references(() => prospect.id),
  externalId: text("external_id").notNull().unique(),
  startedAt: text("started_at").notNull(),
  durationSec: integer("duration_sec").notNull(),
  direction: text("direction").notNull(),
  answered: boolean("answered").notNull(),
  importedAt: timestamp("imported_at").defaultNow().notNull(),
});

/** Ajout d'une liste de prospection à une séquence Lemlist. */
export const lemlistPush = pgTable("lemlist_push", {
  id: serial("id").primaryKey(),
  listId: integer("list_id").notNull().references(() => callList.id),
  sequenceId: text("sequence_id").notNull(),
  sequenceName: text("sequence_name").notNull(),
  added: integer("added").notNull(),
  skipped: integer("skipped").notNull(),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
