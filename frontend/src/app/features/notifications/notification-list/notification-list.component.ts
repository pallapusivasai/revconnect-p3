import { Component, OnInit } from '@angular/core';
import { NotificationService } from '../../../core/services/notification.service';
import { Notification } from '../../../shared/models/models';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({ selector: 'app-notification-list', templateUrl: './notification-list.component.html', styleUrls: ['./notification-list.component.css'] })
export class NotificationListComponent implements OnInit {
  notifications: Notification[] = [];
  loading = true;
  unreadCount = 0;
  showClearAllConfirm = false;
  loadError = '';

  constructor(private notifService: NotificationService) {}

  ngOnInit(): void {
    this.notifService.unreadCount$.subscribe(c => this.unreadCount = c);
    this.load();
  }

  load(): void {
    this.loading = true;
    this.loadError = '';
    this.notifService.getNotifications().pipe(catchError((err) => {
      this.loadError = err?.status === 500
        ? 'Notifications are temporarily unavailable. Please restart the backend services and try again.'
        : 'Could not load notifications right now.';
      return of([]);
    })).subscribe(list => {
      this.notifications = list; this.loading = false;
    });
  }

  markAsRead(n: Notification): void {
    if (n.isRead) return;
    this.notifService.markAsRead(n.id).pipe(catchError(() => of(null))).subscribe(() => { n.isRead = true; });
  }

  markAllAsRead(): void {
    this.notifService.markAllAsRead().pipe(catchError(() => of(null))).subscribe(() => {
      this.notifications.forEach(n => n.isRead = true);
    });
  }

  deleteNotification(n: Notification): void {
    this.notifService.deleteNotification(n.id).pipe(catchError(() => of(null))).subscribe(() => {
      this.notifications = this.notifications.filter(x => x.id !== n.id);
      if (!n.isRead) this.unreadCount = Math.max(0, this.unreadCount - 1);
    });
  }

  clearAll(): void {
    this.showClearAllConfirm = true;
  }

  cancelClearAll(): void {
    this.showClearAllConfirm = false;
  }

  confirmClearAll(): void {
    this.notifService.clearAllNotifications().pipe(catchError(() => of(null))).subscribe(() => {
      this.notifications = [];
      this.showClearAllConfirm = false;
    });
  }

  getNotifIcon(type: string): string {
    const icons: Record<string, string> = {
      CONNECTION_REQUEST: '🤝', CONNECTION_ACCEPTED: '✅', NEW_FOLLOWER: '👤',
      POST_LIKED: '❤️', POST_COMMENTED: '💬', POST_SHARED: '🔄',
      COMMENT_LIKED: '👍', COMMENT_REPLIED: '↩️'
    };
    return icons[type] || '🔔';
  }

  getNotifBg(type: string): string {
    const bgs: Record<string, string> = {
      CONNECTION_REQUEST: '#EEF2FF', CONNECTION_ACCEPTED: '#D1FAE5', NEW_FOLLOWER: '#E0E7FF',
      POST_LIKED: '#FEE2E2', POST_COMMENTED: '#FEF3C7', POST_SHARED: '#CFFAFE',
      COMMENT_LIKED: '#DCFCE7', COMMENT_REPLIED: '#E0F2FE'
    };
    return bgs[type] || '#F1F5F9';
  }

  timeAgo(dateStr: string): string {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }
}
