import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({ selector: 'app-register', templateUrl: './register.component.html', styleUrls: ['./register.component.css'] })
export class RegisterComponent {
  registerForm: FormGroup;
  loading = false; error = ''; success = ''; showPassword = false;

  accountTypes = [
    { value: 'PERSONAL', icon: '👤', name: 'Personal', desc: 'Friends & colleagues' },
    { value: 'CREATOR',  icon: '🎨', name: 'Creator',  desc: 'Share your content' },
    { value: 'BUSINESS', icon: '🏢', name: 'Business', desc: 'Grow your brand' }
  ];

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) {
    this.registerForm = this.fb.group({
      role:      ['PERSONAL', Validators.required],
      firstName: [''],
      lastName:  [''],
      username:  ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
      email:     ['', [Validators.required, Validators.email]],
      password:  ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  get f() { return this.registerForm.controls; }

  selectRole(role: string) { this.registerForm.patchValue({ role }); }

  get passwordStrengthWidth(): string {
    const p = this.f['password'].value || '';
    if (p.length < 6) return '25%';
    if (p.length < 8) return '50%';
    const hasUpper = /[A-Z]/.test(p), hasNum = /[0-9]/.test(p), hasSym = /[^A-Za-z0-9]/.test(p);
    const score = [hasUpper, hasNum, hasSym].filter(Boolean).length;
    return score === 3 ? '100%' : score === 2 ? '75%' : '50%';
  }

  get passwordStrengthColor(): string {
    const w = this.passwordStrengthWidth;
    if (w === '25%') return '#EF4444';
    if (w === '50%') return '#F59E0B';
    if (w === '75%') return '#10B981';
    return '#4F46E5';
  }

  get passwordStrengthLabel(): string {
    const w = this.passwordStrengthWidth;
    if (w === '25%') return 'Weak';
    if (w === '50%') return 'Fair';
    if (w === '75%') return 'Good';
    return 'Strong';
  }

  onSubmit() {
    if (this.registerForm.invalid) return;
    this.loading = true; this.error = ''; this.success = '';
    this.authService.register(this.registerForm.value).subscribe({
      next: () => {
        this.loading = false;
        this.success = 'Account created! Redirecting to your feed...';
        setTimeout(() => this.router.navigate(['/feed']), 1500);
      },
      error: (err) => { this.error = err.error?.message || 'Registration failed.'; this.loading = false; }
    });
  }
}
