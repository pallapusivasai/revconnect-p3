import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class NetworkService {

  private readonly API = `${environment.apiUrl}/network`;

  constructor(private http: HttpClient) {}

  // ── Follow ─────────────────────────────────────────────────────────
  follow(userId: number): Observable<any> {
    return this.http.post(`${this.API}/follow/${userId}`, {});
  }

  unfollow(userId: number): Observable<any> {
    return this.http.delete(`${this.API}/follow/${userId}`);
  }

  isFollowing(userId: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.API}/is-following/${userId}`);
  }

  getFollowerCount(userId: number): Observable<number> {
    return this.http.get<number>(`${this.API}/follower-count/${userId}`);
  }

  getFollowingCount(userId: number): Observable<number> {
    return this.http.get<number>(`${this.API}/following-count/${userId}`);
  }

  // ── Connections ────────────────────────────────────────────────────
  /** Send a connection request to another user */
  sendRequest(userId: number): Observable<any> {
    return this.http.post(`${this.API}/connections/request/${userId}`, {});
  }

  /** Accept an incoming connection request by connection ID */
  acceptRequest(connectionId: number): Observable<any> {
    return this.http.put(`${this.API}/connections/${connectionId}/accept`, {});
  }

  /** Reject an incoming connection request by connection ID */
  rejectRequest(connectionId: number): Observable<any> {
    return this.http.put(`${this.API}/connections/${connectionId}/reject`, {});
  }

  /** Remove/disconnect an existing connection by other user's ID */
  removeConnection(userId: number): Observable<any> {
    return this.http.delete(`${this.API}/connections/user/${userId}`);
  }

  /** Get all accepted connections for current user */
  getConnections(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API}/connections`);
  }

  /** Get pending (received) connection requests */
  getPendingRequests(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API}/connections/pending`);
  }

  /** Get sent (outgoing) connection requests */
  getSentRequests(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API}/connections/sent`);
  }

  /** Get users not yet connected (for discover tab) */
  getSuggestedConnections(limit: number = 20): Observable<any[]> {
    return this.http.get<any[]>(`${this.API}/suggestions?limit=${limit}`);
  }
}
