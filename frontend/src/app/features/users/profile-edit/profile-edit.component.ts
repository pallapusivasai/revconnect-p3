import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { UserService, UserProfile } from '../../../core/services/user.service';

@Component({
  selector: 'app-profile-edit',
  templateUrl: './profile-edit.component.html'
})
export class ProfileEditComponent implements OnInit {

  editForm: FormGroup;
  loading = false;
  saving = false;
  error = '';
  success = '';
  currentUserId = 0;
  profile: UserProfile | null = null;
  role = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private userService: UserService,
    private router: Router
  ) {
    this.editForm = this.fb.group({
      firstName: [''],
      lastName: [''],
      bio: [''],
      profilePictureUrl: [''],
      location: [''],
      website: [''],
      displayName: [''],
      category: [''],
      contactEmail: [''],
      contactPhone: [''],
      businessAddress: ['']
    });
  }

  ngOnInit(): void {
    this.currentUserId = this.authService.getCurrentUserId() ?? 0;
    this.role = this.authService.getUserRole() ?? 'PERSONAL';
    this.loading = true;
    this.userService.getCurrentUserProfile().subscribe({
      next: (profile) => {
        this.profile = profile;
        this.editForm.patchValue(profile);
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load profile.';
        this.loading = false;
      }
    });
  }

  isCreatorOrBusiness(): boolean {
    return this.role === 'CREATOR' || this.role === 'BUSINESS';
  }

  onSubmit(): void {
    this.saving = true;
    this.error = '';
    this.success = '';
    this.userService.updateProfile(this.editForm.value).subscribe({
      next: () => {
        this.success = 'Profile updated successfully!';
        this.saving = false;
        setTimeout(() => this.router.navigate(['/profile', this.currentUserId]), 1500);
      },
      error: () => {
        this.error = 'Failed to update profile. Please try again.';
        this.saving = false;
      }
    });
  }
}
