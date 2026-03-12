import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Notification, NotificationCount } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class NotificationService {

  private readonly API = `${environment.apiUrl}/notifications`;
  private _unreadCount = new BehaviorSubject<number>(0);
  unreadCount$ = this._unreadCount.asObservable();

  constructor(private http: HttpClient) {}

  getNotifications(): Observable<Notification[]> {
    return this.http.get<Notification[]>(this.API);
  }

  getUnreadCount(): Observable<NotificationCount> {
    return this.http.get<NotificationCount>(`${this.API}/count`).pipe(
      tap(res => this._unreadCount.next(res.unread))
    );
  }

  markAsRead(id: number): Observable<Notification> {
    return this.http.put<Notification>(`${this.API}/${id}/read`, {}).pipe(
      tap(() => {
        const current = this._unreadCount.value;
        if (current > 0) this._unreadCount.next(current - 1);
      })
    );
  }

  markAllAsRead(): Observable<void> {
    return this.http.put<void>(`${this.API}/read-all`, {}).pipe(
      tap(() => this._unreadCount.next(0))
    );
  }

  deleteNotification(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`);
  }

  clearAllNotifications(): Observable<void> {
    return this.http.delete<void>(`${this.API}/clear-all`).pipe(
      tap(() => this._unreadCount.next(0))
    );
  }

  refreshCount(): void {
    this.getUnreadCount().subscribe();
  }
}
