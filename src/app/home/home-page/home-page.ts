import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DashboardSummary } from '@shared/interfaces';
import Keycloak from 'keycloak-js';
import { DashboardService } from '../dashboard.service';

const ROLE_LABELS: Record<string, string> = {
  PATIENT: 'Paciente',
  ADMIN: 'Administrador',
};

const PREFERRED_ROLES = ['PATIENT', 'ADMIN'] as const;

@Component({
  selector: 'app-home-page',
  imports: [],
  templateUrl: './home-page.html',
})
export class HomePage implements OnInit {

  name = signal('');
  role = signal('');
  summary = signal<DashboardSummary | null>(null);
  isLoading = signal(true);
  error = signal<string | null>(null);

  statCards = computed(() => {
    const data = this.summary();
    if (!data) return [];
    return [
      { label: 'Pacientes', value: data.patientsCount },
      { label: 'Doctores', value: data.doctorsCount },
      { label: 'Especialidades', value: data.specialties.count },
      { label: 'Citas reservadas', value: data.appointmentsCount },
    ];
  });

  private keycloak = inject(Keycloak);
  private dashboardService = inject(DashboardService);
  private destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    void this.loadGreeting();
    this.loadSummary();
  }

  private loadSummary(): void {
    this.dashboardService
      .getSummary()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (summary) => {
          this.summary.set(summary);
          this.isLoading.set(false);
        },
        error: () => {
          this.error.set('No se pudo cargar el resumen. Inténtalo de nuevo.');
          this.isLoading.set(false);
        },
      });
  }

  private async loadGreeting(): Promise<void> {
    this.role.set(this.resolveRoleLabel());
    try {
      const profile = await this.keycloak.loadUserProfile();
      this.name.set(profile.firstName || profile.username || this.preferredUsername());
    } catch {
      this.name.set(this.preferredUsername());
    }
  }

  private resolveRoleLabel(): string {
    const roles = this.realmRoles();
    const role = PREFERRED_ROLES.find((r) => roles.includes(r));
    return role ? ROLE_LABELS[role] : '';
  }

  private realmRoles(): string[] {
    const realmAccess = this.keycloak.tokenParsed?.['realm_access'] as
      | { roles?: string[] }
      | undefined;
    return realmAccess?.roles ?? [];
  }

  private preferredUsername(): string {
    return (this.keycloak.tokenParsed?.['preferred_username'] as string | undefined) ?? '';
  }
}
