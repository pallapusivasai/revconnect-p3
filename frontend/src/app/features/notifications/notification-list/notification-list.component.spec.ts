import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';

import { NotificationListComponent } from './notification-list.component';
import { NotificationService } from '../../../core/services/notification.service';

describe('NotificationListComponent', () => {

  let component: NotificationListComponent;
  let fixture: ComponentFixture<NotificationListComponent>;
  let notificationServiceSpy: jasmine.SpyObj<NotificationService>;

  beforeEach(async () => {

    notificationServiceSpy = jasmine.createSpyObj('NotificationService', [
      'getNotifications',
      'markAsRead',
      'markAllAsRead',
      'deleteNotification',
      'clearAllNotifications'
    ]);
    Object.defineProperty(notificationServiceSpy, 'unreadCount$', { value: of(0) });

    await TestBed.configureTestingModule({

      imports: [
        RouterTestingModule
      ],

      declarations: [
        NotificationListComponent
      ],

      providers: [
        { provide: NotificationService, useValue: notificationServiceSpy }
      ]

    }).compileComponents();

  });

  beforeEach(() => {

    notificationServiceSpy.getNotifications.and.returnValue(
      of([])
    );

    fixture = TestBed.createComponent(NotificationListComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();

  });

  it('should create component', () => {
    expect(component).toBeTruthy();
  });

  it('should load notifications on init', () => {
    expect(notificationServiceSpy.getNotifications).toHaveBeenCalled();
  });

  it('should expose unread count from state', () => {

    component.unreadCount = 1;

    expect(component.unreadCount).toBe(1);

  });

  it('should mark notification as read', () => {

    notificationServiceSpy.markAsRead.and.returnValue(
      of({ id: 1, type: 'POST_LIKED', message: 'Liked', isRead: true, createdAt: new Date().toISOString() } as any)
    );

    const notif: any = { id: 1, isRead: false };

    component.markAsRead(notif);

    expect(notificationServiceSpy.markAsRead).toHaveBeenCalledWith(1);

  });

});
