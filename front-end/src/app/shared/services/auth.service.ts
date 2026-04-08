import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  apiUrl = 'https://localhost:7075/api'; //'http://tradeapp-001-site1.ktempurl.com/api';//'https://localhost:7075/api';
  private fileBaseUrl = 'http://tradeapp-001-site1.ktempurl.com/wwwroot/uploads'; //'https://localhost:7075/wwwroot/uploads';

  login(credentials: { email: string; password: string }) {
    return this.http.post<any>(`${this.apiUrl}/auth/login`, credentials).pipe(
      map(response => {
        if (response && response.token) {
          localStorage.setItem('currentUser', JSON.stringify(response));
        }
        return response;
      })
    );
  }
  createLoan(body: any) {
    const token = this.userDetails?.token;
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
    return this.http.post<any>(`${this.apiUrl}/lc/create-lc-with-documents`, body, { headers }).pipe(
      map(response => response)
    );

  }

  getLoanRequests() {
    const token = this.userDetails?.token;
    const headers = token
      ? new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
      : undefined;

    return this.http.get<any[]>(`${this.apiUrl}/lc/lc-requests`, { headers }).pipe(
      map(response => response ?? [])
    );
  }

  getExporterDashboard() {
    const token = this.userDetails?.token;
    const headers = token
      ? new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
      : undefined;

    return this.http.get<any>(`${this.apiUrl}/lc/exporter-dashboard`, { headers }).pipe(
      map(response => response ?? {
        summary: {
          totalLoans: 0,
          acceptedLoans: 0,
          pendingLoans: 0,
        },
        createdLoansChart: [],
      })
    );
  }

  getLcList() {
    const token = this.userDetails?.token;
    const headers = token
      ? new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
      : undefined;

    return this.http.get<any[]>(`${this.apiUrl}/lc/lc-list`, { headers }).pipe(
      map(response => response ?? [])
    );
  }

  getLcDetails(id: number) {
    const token = this.userDetails?.token;
    const headers = token
      ? new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
      : undefined;

    return this.http.get<any>(`${this.apiUrl}/lc/lc-list/${id}`, { headers }).pipe(
      map(response => response ?? null)
    );
  }

  getDocumentFileUrl(filePath: string) {
    if (!filePath) {
      return '';
    }

    if (/^https?:\/\//i.test(filePath)) {
      return filePath;
    }

    const normalizedPath = filePath.replace(/^\/+/, '');
    return `${this.fileBaseUrl}/${normalizedPath}`;
  }

  getCurrentUserInformation() {
    const token = this.userDetails?.token;
    const headers = token
      ? new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
      : undefined;

    return this.http.get<any>(`${this.apiUrl}/auth`, { headers }).pipe(
      map(response => response ?? null)
    );
  }

  submitBankOffer(body: {
    lcRequestId: number;
    bankId: number;
    interestRate: number;
    amountOffered: number;
    processingFee: number;
    validUntil: string;
  }) {
    const token = this.userDetails?.token;
    const headers = token
      ? new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
      : undefined;

    return this.http.post<any>(`${this.apiUrl}/bank-offer/submit-offer`, body, { headers }).pipe(
      map(response => response)
    );
  }

  getBankOffersList() {
    const token = this.userDetails?.token;
    const headers = token
      ? new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
      : undefined;

    return this.http.get<any[]>(`${this.apiUrl}/bank-offer/offers-list`, { headers }).pipe(
      map(response => response ?? [])
    );
  }

  getFinancierDashboard() {
    const token = this.userDetails?.token;
    const headers = token
      ? new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
      : undefined;

    return this.http.get<any>(`${this.apiUrl}/bank-offer/financier-dashboard`, { headers }).pipe(
      map(response => response ?? {
        summary: {
          totalOfferedLoans: 0,
          acceptedLoans: 0,
          rejectedLoans: 0,
        },
        offeredLoansChart: [],
      })
    );
  }

  getBankAcceptedOffersList() {
    const token = this.userDetails?.token;
    const headers = token
      ? new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
      : undefined;

    return this.http.get<any[]>(`${this.apiUrl}/bank-offer/bank-accepted-offers`, { headers }).pipe(
      map(response => response ?? [])
    );
  }

  getadminAcceptedOffersList() {
    const token = this.userDetails?.token;
    const headers = token
      ? new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
      : undefined;

    return this.http.get<any[]>(`${this.apiUrl}/bank-offer/admin-accepted-offers`, { headers }).pipe(
      map(response => response ?? [])
    );
  }

  getExporterOffersList() {
    const token = this.userDetails?.token;
    const headers = token
      ? new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
      : undefined;

    return this.http.get<any[]>(`${this.apiUrl}/bank-offer/exporter-offers-list`, { headers }).pipe(
      map(response => response ?? [])
    );
  }

  getExporterAcceptedOffersList() {
    const token = this.userDetails?.token;
    const headers = token
      ? new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
      : undefined;

    return this.http.get<any[]>(`${this.apiUrl}/bank-offer/exporter-accepted-offers`, { headers }).pipe(
      map(response => response ?? [])
    );
  }

  getExportersList() {
    const token = this.userDetails?.token;
    const headers = token
      ? new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
      : undefined;

    return this.http.get<any[]>(`${this.apiUrl}/auth/users-list/exporter`, { headers }).pipe(
      map(response => response ?? [])
    );
  }

  getFinanciersList() {
    const token = this.userDetails?.token;
    const headers = token
      ? new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
      : undefined;

    return this.http.get<any[]>(`${this.apiUrl}/auth/users-list/bank`, { headers }).pipe(
      map(response => response ?? [])
    );
  }

  getAdminDashboard() {
    const token = this.userDetails?.token;
    const headers = token
      ? new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
      : undefined;

    return this.http.get<any>(`${this.apiUrl}/auth/admin-dashboard`, { headers }).pipe(
      map(response => response ?? {
        summary: {
          totalExporters: 0,
          totalFinanciers: 0,
          totalAcceptedLoans: 0,
        },
        adminOverviewChart: [],
      })
    );
  }

  selectBankOffer(body: {
    bankOfferId: number;
    lcRequestId: number;
    bankId: number;
  }) {
    const token = this.userDetails?.token;
    const headers = token
      ? new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
      : undefined;

    return this.http.post<any>(`${this.apiUrl}/bank-offer/select-bank`, body, { headers }).pipe(
      map(response => response)
    );
  }

  deleteLoanRequest(id: number) {
    const token = this.userDetails?.token;
    const headers = token
      ? new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
      : undefined;

    return this.http.delete<void>(`${this.apiUrl}/lc/${id}`, { headers });
  }

  logout() {
    localStorage.removeItem('currentUser');
  }

  getUserRole(): string | null {
    const userJson = localStorage.getItem('currentUser');
    if (userJson) {
      const user = JSON.parse(userJson);
      return user.role;
    }
    return null;
  }

  getCurrentUser(): any {
    const userJson = localStorage.getItem('currentUser');
    if (userJson) {
      return JSON.parse(userJson);
    }
    return null;
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('currentUser');
  }

  public get userName() {
    return localStorage.getItem('currentUser') ? JSON.parse(localStorage.getItem('currentUser')!).name : null;
  }

  public get role() {
    return localStorage.getItem('currentUser') ? JSON.parse(localStorage.getItem('currentUser')!).role : null;
  }
  public get userDetails() {
    return localStorage.getItem('currentUser') ? JSON.parse(localStorage.getItem('currentUser')!) : null;
  }
}
