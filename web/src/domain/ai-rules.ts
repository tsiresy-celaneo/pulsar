/** Règles pures de l'assistant IA : garde-fous, reconnaissance des questions, vocabulaire de tags. */

/** Données de santé et arrêts maladie : jamais traités par l'assistant (entrée refusée, ligne retirée d'une réponse). */
const HEALTH = /maladie|arr[êe]ts? (?:de travail|m[ée]dical)|sant[ée]|m[ée]dic|handicap|invalidit|hospital|diagnostic|th[ée]rapie|d[ée]pression|burn-?out|enceinte|grossesse|accident du travail/i;
/** Rémunérations : réservées au droit « paie ». */
const SALARY = /salaire|r[ée]mun[ée]ration|fiche de paie|bulletin de (?:paie|salaire)|\bpaie\b|augmentation de|gratification/i;

export const mentionsHealth = (text: string) => HEALTH.test(text);
export const mentionsSalary = (text: string) => SALARY.test(text);
/** Retire d'une liste de lignes celles qui évoquent la santé. */
export const scrubHealth = (lines: string[]) => lines.filter((l) => !HEALTH.test(l));

export const HEALTH_REFUSAL = "Je ne traite pas les données de santé ni les arrêts maladie. Retirez-les de votre demande ou ouvrez l’écran concerné avec vos droits.";
export const SALARY_REFUSAL = "Les rémunérations ne sont pas accessibles avec vos droits : je ne peux pas répondre.";
export const SALARY_REDIRECT = "Je ne manipule pas les montants de paie : ouvrez l’écran Éléments de paie.";

export const MAX_QUESTION = 500;
export const MAX_CV_TEXT = 8000;

export type ToolKey = "tasks" | "needs" | "invoices" | "leaves" | "messages";

/** Mots qui désignent chaque outil ; plusieurs outils peuvent répondre à une même question. */
const INTENTS: [ToolKey, RegExp][] = [
  ["tasks", /t[âa]ches?|journ[ée]e|[àa] faire|todo|priorit/i],
  ["needs", /besoins?|opportunit|appels? d['’]offres?/i],
  ["invoices", /factures?|retard|impay|encaissement|relances?/i],
  ["leaves", /cong[ée]s?|absences?|vacances|rtt/i],
  ["messages", /messages?|messagerie|non lus?/i],
];

export const detectTools = (question: string): ToolKey[] => INTENTS.filter(([, re]) => re.test(question)).map(([key]) => key);

/** Tags connus d'emblée ; complétés par les tags déjà présents dans la CVthèque et les besoins. */
export const BUILTIN_TAGS = [
  "Java", "Spring", "Spring Boot", "Kotlin", "Scala", "Python", "Django", "Flask", "JavaScript", "TypeScript", "React", "Angular", "Vue.js", "Node.js", "Next.js",
  "SQL", "PostgreSQL", "MySQL", "Oracle", "MongoDB", "Redis", "Elasticsearch", "Docker", "Kubernetes", "AWS", "Azure", "GCP", "Terraform", "Ansible", "Jenkins",
  "GitLab", "Git", "DevOps", "Scrum", "Agile", "Kafka", "Spark", "Hadoop", "Talend", "Power BI", "Tableau", ".NET", "C#", "C++", "PHP", "Symfony", "Laravel",
  "SAP", "Salesforce", "Linux", "Jira", "ServiceNow", "Cypress", "Selenium", "Figma",
];
