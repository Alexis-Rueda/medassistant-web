import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '@environments/environment';
import {
  ConditionSummary,
  QueryClassification,
  SymptomAnalysis,
} from '@shared/interfaces';
import { Observable } from 'rxjs';

const API_URL = environment.apiUrl + '/v1/analysis';

@Injectable({ providedIn: 'root' })
export class AnalysisService {

  private http = inject(HttpClient);

  condition(prompt: string): Observable<ConditionSummary> {
    return this.post<ConditionSummary>('/condition', prompt);
  }

  conditions(prompt: string): Observable<ConditionSummary[]> {
    return this.post<ConditionSummary[]>('/conditions', prompt);
  }

  symptoms(prompt: string): Observable<SymptomAnalysis> {
    return this.post<SymptomAnalysis>('/symptoms', prompt);
  }

  classify(prompt: string): Observable<QueryClassification> {
    return this.post<QueryClassification>('/classify', prompt);
  }

  private post<T>(endpoint: string, prompt: string): Observable<T> {
    return this.http.post<T>(`${API_URL}${endpoint}`, {
      prompt,
      model: environment.model,
    });
  }

}
