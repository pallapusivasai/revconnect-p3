import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';

import { LoginComponent } from './login.component';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

describe('LoginComponent', () => {

  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let notificationServiceSpy: jasmine.SpyObj<NotificationService>;

  beforeEach(async () => {

    authServiceSpy = jasmine.createSpyObj('AuthService', [
      'login',
      'forgotPassword'
    ]);
    notificationServiceSpy = jasmine.createSpyObj('NotificationService', ['refreshCount']);

    await TestBed.configureTestingModule({

      imports: [
        ReactiveFormsModule,
        RouterTestingModule.withRoutes([
          { path: 'feed', component: LoginComponent }
        ])
      ],

      declarations: [
        LoginComponent
      ],

      providers: [
        { provide: AuthService, useValue: authServiceSpy },
        { provide: NotificationService, useValue: notificationServiceSpy }
      ]

    }).compileComponents();

  });

  beforeEach(() => {

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();

  });

  it('should login successfully', () => {

    authServiceSpy.login.and.returnValue(
      of({
        accessToken: 'test-token',
        tokenType: 'Bearer',
        userId: 1,
        username: 'john',
        email: 'john@test.com',
        role: 'PERSONAL'
      })
    );

    component.loginForm.setValue({
      usernameOrEmail: 'test',
      password: 'password123'
    });

    component.onSubmit();

    expect(authServiceSpy.login).toHaveBeenCalled();
    expect(notificationServiceSpy.refreshCount).toHaveBeenCalled();

  });

  it('should show login error', () => {

    authServiceSpy.login.and.returnValue(
      throwError(() => ({ error: { message: 'Invalid login' } }))
    );

    component.loginForm.setValue({
      usernameOrEmail: 'test',
      password: 'password123'
    });

    component.onSubmit();

    expect(component.error).toBeTruthy();

  });

});
