export interface UpcomingAppointment {
  doctorName: string;
  specialty: string;
  date: string;
  startTime: string;
}

export interface DashboardSummary {
  patientsCount: number;
  doctorsCount: number;
  specialties: { count: number; names: string[] };
  appointmentsCount: number;
  upcomingAppointments: UpcomingAppointment[];
  availableDates: string[];
}
