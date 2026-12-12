import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '@environments/environment';
import { DashboardSummary } from '@shared/interfaces';
import { Observable } from 'rxjs';

const API_URL = environment.apiUrl + '/v1';

@Injectable({ providedIn: 'root' })
export class DashboardService {

  private http = inject(HttpClient);

  getSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${API_URL}/dashboard/summary`);
  }
}
