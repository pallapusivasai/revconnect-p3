import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';

import { ProfileEditComponent } from './profile-edit.component';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';

describe('ProfileEditComponent', () => {

  let component: ProfileEditComponent;
  let fixture: ComponentFixture<ProfileEditComponent>;

  let userServiceSpy: jasmine.SpyObj<UserService>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let router: Router;

  beforeEach(async () => {

    userServiceSpy = jasmine.createSpyObj(
      'UserService',
      ['getCurrentUserProfile','updateProfile']
    );

    authServiceSpy = jasmine.createSpyObj(
      'AuthService',
      ['getCurrentUserId', 'getUserRole']
    );

    await TestBed.configureTestingModule({

      imports: [ReactiveFormsModule, RouterTestingModule],

      declarations: [ProfileEditComponent],

      providers: [

        { provide: UserService, useValue: userServiceSpy },
        { provide: AuthService, useValue: authServiceSpy },

      ]

    }).compileComponents();

  });

  beforeEach(() => {
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);

    authServiceSpy.getCurrentUserId.and.returnValue(1);
    authServiceSpy.getUserRole.and.returnValue('PERSONAL');
    userServiceSpy.getCurrentUserProfile
      .and.returnValue(
        of({
          id: 1,
          email: 'john@test.com',
          username: 'john',
          role: 'PERSONAL',
          firstName:'John',
          lastName:'Doe',
          bio:'Developer'
        } as any)
      );

    fixture = TestBed.createComponent(ProfileEditComponent);

    component = fixture.componentInstance;

    fixture.detectChanges();

  });

  it('should create component', () => {

    expect(component).toBeTruthy();

  });

  it('should initialize form', () => {

    expect(component.editForm).toBeDefined();

  });

  it('should load user profile', () => {

    expect(userServiceSpy.getCurrentUserProfile)
      .toHaveBeenCalled();

  });

  it('should update profile successfully', () => {

    userServiceSpy.updateProfile
      .and.returnValue(of({} as any));

    component.onSubmit();

    expect(userServiceSpy.updateProfile)
      .toHaveBeenCalled();

    expect(component.success).toContain('Profile updated successfully');

    expect(component.loading).toBeFalse();
    expect(component.saving).toBeFalse();

  });

  it('should handle update error', () => {

    userServiceSpy.updateProfile
      .and.returnValue(

        throwError(() => ({
          error:{message:'Update failed'}
        }))

      );

    component.onSubmit();

    expect(component.error)
      .toBe('Failed to update profile. Please try again.');

    expect(component.saving)
      .toBeFalse();

  });

});
