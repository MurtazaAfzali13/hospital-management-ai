export type AnalyticsRange = "today" | "week" | "month" | "year";

export interface AnalyticsSeriesPoint {
  label: string;
  appointments: number;
  completed: number;
  revenue: number;
}

export interface DoctorAnalyticsData {
  range: AnalyticsRange;
  kpis: {
    total_appointments: number;
    completed_appointments: number;
    pending_appointments: number;
    in_progress_appointments: number;
    no_show_appointments: number;
    total_revenue: number;
    unpaid_amount: number;
  };
  series: AnalyticsSeriesPoint[];
}

export interface DashboardAppointmentItem {
  id: string;
  patient_id: string;
  appointment_time: string;
  status: "pending" | "in_progress" | "completed" | "cancelled" | "no_show";
  reason: string | null;
  patient: {
    full_name: string;
    full_name_en: string | null;
    phone: string | null;
    avatar_url: string | null;
  } | null;
}