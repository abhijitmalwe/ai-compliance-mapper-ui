import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';


export interface ScanRequestDto {
  cloneUrl: string;
  branch: string;
}


@Injectable({
  providedIn: 'root'
})
export class SecurityService {

  private baseUrl = 'https://localhost:7110/api/HipaaRisk'; // backend URL

  constructor(private http: HttpClient) {}

 scanRepo(request: any): Observable<Blob> {
  return this.http.post(`${this.baseUrl}/hippa`, request, {
    headers: { 'Content-Type': 'application/json' },
    responseType: 'blob'
  });
}
}
