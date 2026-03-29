import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { UserRole } from '../../../core/models/user.model';
import { filter, take } from 'rxjs/operators';

@Component({
  selector: 'app-admin-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './admin-register.component.html',
  styleUrl: './admin-register.component.scss'
})
export class AdminRegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  registerForm: FormGroup;
  loading = false;
  errorMessage = '';
  successMessage = '';
  showPassword = false;
  showConfirmPassword = false;

  // Code secret pour l'inscription admin (à changer en production)
  private readonly ADMIN_SECRET_CODE = 'BAZIN_ADMIN_2024';
  showSecretCode = false;

  constructor() {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.pattern(/^(\+221)?[0-9]{9}$/)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      secretCode: ['', [Validators.required]],
      role: [UserRole.MODERATOR, [Validators.required]],
      acceptTerms: [false, [Validators.requiredTrue]]
    }, { validators: this.passwordMatchValidator });
  }

  // Validateur personnalisé pour vérifier que les mots de passe correspondent
  passwordMatchValidator(g: FormGroup) {
    const password = g.get('password')?.value;
    const confirmPassword = g.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { mismatch: true };
  }

  togglePasswordVisibility(field: 'password' | 'confirmPassword') {
    if (field === 'password') {
      this.showPassword = !this.showPassword;
    } else {
      this.showConfirmPassword = !this.showConfirmPassword;
    }
  }

  toggleSecretCode() {
    this.showSecretCode = !this.showSecretCode;
  }

  onSubmit() {
    if (this.registerForm.invalid) {
      Object.keys(this.registerForm.controls).forEach(key => {
        this.registerForm.get(key)?.markAsTouched();
      });
      return;
    }

    // Vérifier le code secret
    const secretCode = this.registerForm.get('secretCode')?.value;
    if (secretCode !== this.ADMIN_SECRET_CODE) {
      this.errorMessage = 'Code secret incorrect. Seuls les administrateurs autorisés peuvent s\'inscrire.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const formValue = this.registerForm.value;

    this.authService.registerAdmin(
      formValue.email,
      formValue.password,
      formValue.firstName,
      formValue.lastName,
      formValue.role,
      formValue.phone
    ).subscribe({
      next: (response) => {
        this.successMessage = 'Compte administrateur créé avec succès! Redirection...';
        this.loading = false;
        
        // Attendre que currentUser$ émette un utilisateur admin avant de rediriger
        this.authService.currentUser$.pipe(
          filter(user => user !== null && (user.role === UserRole.ADMIN || user.role === UserRole.MODERATOR)),
          take(1)
        ).subscribe(() => {
          this.router.navigate(['/admin/dashboard']);
        });
      },
      error: (error) => {
        console.error('Erreur d\'inscription:', error);
        this.errorMessage = 'Une erreur est survenue lors de l\'inscription. Veuillez réessayer.';
        this.loading = false;
      }
    });
  }

  // Getters pour faciliter l'accès aux contrôles du formulaire
  get f() { return this.registerForm.controls; }

  get passwordMismatch() {
    return this.registerForm.hasError('mismatch') && 
           this.registerForm.get('confirmPassword')?.touched;
  }
}
