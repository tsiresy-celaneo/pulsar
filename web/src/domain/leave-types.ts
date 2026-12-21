export const LEAVE_TYPES = {
  conge: "Congé payé",
  rtt: "RTT",
  sans_solde: "Sans solde",
  repos: "Repos compensateur",
  maladie: "Maladie",
  autre: "Autre",
} as const;
export type LeaveType = keyof typeof LEAVE_TYPES;

export const LEAVE_STATUS = {
  demande: { label: "En attente", tone: "sky" },
  validee: { label: "Validée", tone: "green" },
  refusee: { label: "Refusée", tone: "coral" },
} as const;
export type LeaveStatus = keyof typeof LEAVE_STATUS;
