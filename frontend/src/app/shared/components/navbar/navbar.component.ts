import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { UserService, UserProfile } from '../../../core/services/user.service';
import { Subscription, interval, Subject, of } from 'rxjs';
import { switchMap, catchError, debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit, OnDestroy {

  unreadCount = 0;
  currentUserId: number | null;
  username: string | null;
  role: string | null;
  usernameInitial = '?';
  searchQuery = '';
  searchResults: UserProfile[] = [];
  suggestedUsers: UserProfile[] = [];
  showSearchResults = false;

  private subs: Subscription[] = [];
  private searchSubject = new Subject<string>();

  constructor(
    public authService: AuthService,
    private notifService: NotificationService,
    private userService: UserService,
    private router: Router
  ) {
    this.currentUserId = authService.getCurrentUserId();
    this.username = authService.getCurrentUsername();
    this.role = authService.getUserRole();
    this.usernameInitial = (this.username || '?')[0].toUpperCase();
  }

  ngOnInit() {
    this.subs.push(
      this.notifService.unreadCount$.subscribe(count => this.unreadCount = count)
    );
    this.subs.push(
      this.authService.currentUser$.subscribe(user => {
        this.currentUserId = user?.userId ?? null;
        this.username = user?.username ?? null;
        this.role = user?.role ?? null;
        this.usernameInitial = (this.username || '?')[0].toUpperCase();
      })
    );
    this.notifService.getUnreadCount().pipe(catchError(() => of({total:0, unread:0}))).subscribe();
    this.userService.getAllUsers().pipe(catchError(() => of([]))).subscribe(users => {
      this.suggestedUsers = this.rankUsers(users).slice(0, 5);
    });
    this.subs.push(
      this.searchSubject.pipe(
        debounceTime(250),
        distinctUntilChanged(),
        switchMap(query => query.trim()
          ? this.userService.searchUsers(query).pipe(catchError(() => of([])))
          : of([])
        )
      ).subscribe(users => {
        this.searchResults = this.rankUsers(users);
      })
    );

    this.subs.push(
      interval(30000).pipe(
        switchMap(() => this.notifService.getUnreadCount().pipe(catchError(() => of({total:0, unread:0}))))
      ).subscribe()
    );
  }

  ngOnDestroy() { this.subs.forEach(s => s.unsubscribe()); }

  logout() { this.authService.logout(); }

  onSearchChange(value: string): void {
    this.searchQuery = value;
    this.showSearchResults = true;
    this.searchSubject.next(value);
    if (!value.trim()) {
      this.searchResults = [];
    }
  }

  get visibleSearchResults(): UserProfile[] {
    return this.searchQuery.trim() ? this.searchResults.slice(0, 6) : this.suggestedUsers;
  }

  goToProfile(userId: number): void {
    this.showSearchResults = false;
    this.searchQuery = '';
    this.searchResults = [];
    this.router.navigate(['/profile', userId]);
  }

  getInitial(value: string): string {
    return (value || '?')[0].toUpperCase();
  }

  hideSearchResults(): void {
    setTimeout(() => this.showSearchResults = false, 150);
  }

  showSuggestions(): void {
    this.showSearchResults = true;
  }

  private rankUsers(users: UserProfile[]): UserProfile[] {
    return (users || [])
      .filter(user => !!user?.id && user.id !== this.currentUserId)
      .sort((a, b) => {
        const aPersonal = a.role === 'PERSONAL' ? 0 : 1;
        const bPersonal = b.role === 'PERSONAL' ? 0 : 1;
        if (aPersonal !== bPersonal) return aPersonal - bPersonal;
        return (a.fullName || a.username || '').localeCompare(b.fullName || b.username || '');
      });
  }
}
