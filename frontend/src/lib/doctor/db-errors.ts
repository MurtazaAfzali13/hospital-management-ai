/**
 * Maps Postgres / PostgREST errors (from the RLS + guard-trigger migration) to translatable keys.
 * Guard triggers raise messages that START WITH a token:  "payment_locked: payment is locked (already paid)".
 * Add every key below to messages/{fa,en}.json under the namespace that shows the error.
 */
export type ActionErrorKey =
  | "unauthorized"       // not logged in / not a doctor
  | "forbidden"          // blocked by RLS or an immutability rule
  | "invalidInput"       // bad id / bad number / bad enum
  | "notFound"           // row does not exist OR is not yours (deliberately indistinguishable)
  | "invalidTransition"  // status change not allowed from the current state
  | "alreadyPaid"        // payment is locked
  | "notBillable"        // appointment is not in_progress / completed
  | "invalidAmount"      // negative / too large / not a number
  | "alreadyExists"      // 23505 (duplicate)
  | "recordAlreadyExists"// 23505 on medical_records.appointment_id
  | "patientNotFound"    // RLS refused the record: patient not linked / appointment not yours
  | "ruleViolated"       // any other 23514
  | "saveFailed";

export interface DbErrorLike { code?: string | null; message?: string | null }

const TOKEN_TO_KEY: Record<string, ActionErrorKey> = {
  unauthorized: "unauthorized",
  invalid_input: "invalidInput",
  time_must_be_future: "invalidInput",
  invalid_status_transition: "invalidTransition",
  patient_may_only_cancel_pending: "invalidTransition",
  only_pending_editable: "invalidTransition",
  cannot_edit_while_cancelling: "invalidTransition",
  doctor_cannot_edit_time_or_reason: "forbidden",
  appointment_immutable: "forbidden",
  not_a_party: "forbidden",
  payment_locked: "alreadyPaid",
  payment_not_billable: "notBillable",
  amount_too_large: "invalidAmount",
  not_your_appointment: "notFound",
  payment_status_not_allowed: "forbidden",
  payment_identity_immutable: "forbidden",
  doctor_cannot_refund: "forbidden",
  prescription_immutable: "forbidden",
  role_change_forbidden: "forbidden",
  role_must_be_patient: "forbidden",
};

export function extractToken(message: string | null | undefined): string | null {
  const m = /^([a-z][a-z_]*):/.exec(message ?? "");
  return m ? m[1] : null;
}

export function mapDbError(
  error: DbErrorLike,
  opts: { rls?: ActionErrorKey; duplicate?: ActionErrorKey } = {}
): ActionErrorKey {
  const token = extractToken(error.message);
  if (token && TOKEN_TO_KEY[token]) return TOKEN_TO_KEY[token];
  switch (error.code) {
    case "42501": return opts.rls ?? "forbidden";            // RLS / privilege
    case "23505": return opts.duplicate ?? "alreadyExists";  // unique violation
    case "23514": return "ruleViolated";                     // check violation without a known token
    case "22003": return "invalidAmount";                    // numeric overflow
    case "22P02":
    case "22023": return "invalidInput";                     // bad uuid / bad parameter
    case "23503": return "notFound";                         // foreign key violation
    default: return "saveFailed";
  }
}
