import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { NetworkService } from '../../../core/services/network.service';
import { UserService, UserProfile } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { Connection } from '../../../shared/models/models';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({ selector: 'app-connections', templateUrl: './connections.component.html', styleUrls: ['./connections.component.css'] })
export class ConnectionsComponent implements OnInit {
  tab: 'discover' | 'connections' | 'pending' = 'discover';
  connections: Connection[] = [];
  pendingRequests: Connection[] = [];
  sentRequests: Connection[] = [];
  allUsers: UserProfile[] = [];
  sentUserIds = new Set<number>();
  currentUserId = 0;
  loading = false;
  message = '';

  constructor(
    private networkService: NetworkService,
    private userService: UserService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.currentUserId = this.authService.getCurrentUserId() ?? 0;
    this.loadAll();
  }

  loadAll(): void {
    this.loading = true;
    this.networkService.getConnections().pipe(catchError(() => of([]))).subscribe(list => this.connections = list.map(c => this.normalizeConnection(c)));
    this.networkService.getPendingRequests().pipe(catchError(() => of([]))).subscribe(list => this.pendingRequests = list.map(c => this.normalizeConnection(c)));
    this.networkService.getSentRequests().pipe(catchError(() => of([]))).subscribe(list => {
      this.sentRequests = list.map(c => this.normalizeConnection(c));
      this.sentRequests.forEach((r: any) => this.sentUserIds.add(r.addresseeId));
    });
    this.userService.getAllUsers().pipe(catchError(() => of([]))).subscribe(users => {
      this.allUsers = users.filter(u => u.id !== this.currentUserId);
      this.loading = false;
    });
  }

  sendRequest(user: UserProfile): void {
    this.message = '';
    this.networkService.sendRequest(user.id).subscribe({
      next: () => {
        this.sentUserIds.add(user.id);
        this.message = `Connection request sent to ${user.fullName || user.username}.`;
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 409) {
          this.sentUserIds.add(user.id);
          this.message = `A request for ${user.fullName || user.username} already exists.`;
          return;
        }

        this.message = `Could not send a connection request to ${user.fullName || user.username}.`;
      }
    });
  }

  accept(c: Connection): void {
    this.networkService.acceptRequest(c.id).pipe(catchError(() => of(null))).subscribe(r => {
      if (r !== null) {
        this.pendingRequests = this.pendingRequests.filter(x => x.id !== c.id);
        this.connections.push({ ...c, status: 'ACCEPTED' });
      }
    });
  }

  reject(c: Connection): void {
    this.networkService.rejectRequest(c.id).pipe(catchError(() => of(null))).subscribe(r => {
      if (r !== null) this.pendingRequests = this.pendingRequests.filter(x => x.id !== c.id);
    });
  }

  removeConnection(c: Connection): void {
    this.networkService.removeConnection(this.getOtherUserId(c)).pipe(catchError(() => of(null))).subscribe(r => {
      if (r !== null) this.connections = this.connections.filter(x => x.id !== c.id);
    });
  }

  isConnected(userId: number): boolean {
    return this.connections.some(c => c.requesterId === userId || c.addresseeId === userId);
  }

  hasSentRequest(userId: number): boolean { return this.sentUserIds.has(userId); }

  getInitial(name: string): string { return (name || '?')[0].toUpperCase(); }

  getRoleGradient(role: string): string {
    if (role === 'CREATOR') return 'linear-gradient(135deg, #7C3AED, #EC4899)';
    if (role === 'BUSINESS') return 'linear-gradient(135deg, #059669, #0EA5E9)';
    return 'linear-gradient(135deg, #4F46E5, #7C3AED)';
  }

  getOtherUserName(c: Connection): string {
    return c.requesterId === this.currentUserId
      ? (c.addresseeFullName || c.addresseeUsername || 'User')
      : (c.requesterFullName || c.requesterUsername || 'User');
  }

  getOtherUserUsername(c: Connection): string {
    return c.requesterId === this.currentUserId
      ? (c.addresseeUsername || '')
      : (c.requesterUsername || '');
  }

  getOtherUserId(c: Connection): number {
    return c.requesterId === this.currentUserId ? c.addresseeId : c.requesterId;
  }

  private normalizeConnection(connection: any): Connection {
    const requesterId = Number(connection?.requesterId ?? connection?.userId ?? 0);
    const addresseeId = Number(connection?.addresseeId ?? connection?.connectedUserId ?? connection?.userDetails?.id ?? 0);
    const username = connection?.userDetails?.username;
    const fullName = connection?.userDetails?.fullName;

    return {
      id: Number(connection?.id ?? 0),
      requesterId,
      requesterUsername: requesterId === this.currentUserId ? this.authService.getCurrentUsername() ?? '' : username,
      requesterFullName: requesterId === this.currentUserId ? this.authService.getCurrentUsername() ?? '' : fullName,
      addresseeId,
      addresseeUsername: requesterId === this.currentUserId ? username : this.authService.getCurrentUsername() ?? '',
      addresseeFullName: requesterId === this.currentUserId ? fullName : this.authService.getCurrentUsername() ?? '',
      status: connection?.status ?? 'PENDING',
      createdAt: connection?.createdAt
    };
  }
}
