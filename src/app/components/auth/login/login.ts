import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../services/auth';

// Interface pour les réponses d'authentification
interface AuthResponse {
  success: boolean;
  message: string;
  user?: any;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatTabsModule,
    MatSnackBarModule
  ],
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class LoginComponent {
  loginForm: FormGroup;
  registerForm: FormGroup;
  hidePassword = true;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    // Formulaire de connexion
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });

    // Formulaire d'inscription
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      username: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    // Rediriger si déjà connecté
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }
  }

  onLogin(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      const { email, password } = this.loginForm.value;
      console.log("l'email envoyé est:"+email+"et son mot de passe est :"+password);
      this.authService.login(email, password).subscribe({
        next: (response: AuthResponse) => {
          if (response.success) {
            this.snackBar.open(response.message, 'Fermer', { 
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/dashboard']);
          } else {
            this.snackBar.open(response.message, 'Fermer', { 
              duration: 4000,
              panelClass: ['error-snackbar']
            });
          }
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Erreur de connexion:', error);
          this.snackBar.open('Erreur de connexion. Veuillez réessayer.', 'Fermer', { 
            duration: 4000,
            panelClass: ['error-snackbar']
          });
          this.isLoading = false;
        }
      });
    } else {
      this.snackBar.open('Veuillez remplir tous les champs correctement', 'Fermer', { 
        duration: 3000 
      });
    }
  }

  onRegister(): void {
    if (this.registerForm.valid) {
      this.isLoading = true;

      this.authService.register(this.registerForm.value).subscribe({
        next: (response: AuthResponse) => {
          if (response.success) {
            this.snackBar.open('Inscription réussie! Vous pouvez maintenant vous connecter.', 'Fermer', { 
              duration: 5000,
              panelClass: ['success-snackbar']
            });
            // Préremplir le formulaire de connexion
            this.loginForm.patchValue({
              email: this.registerForm.value.email,
              password: this.registerForm.value.password
            });
            // Reset du formulaire d'inscription
            this.registerForm.reset();
          } else {
            this.snackBar.open(response.message, 'Fermer', { 
              duration: 5000,
              panelClass: ['error-snackbar']
            });
          }
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Erreur d\'inscription:', error);
          this.snackBar.open('Erreur lors de l\'inscription', 'Fermer', { 
            duration: 5000,
            panelClass: ['error-snackbar']
          });
          this.isLoading = false;
        }
      });
    } else {
      this.snackBar.open('Veuillez remplir tous les champs correctement', 'Fermer', { 
        duration: 3000 
      });
    }
  }

  // Connexion rapide pour les tests
  quickLogin(email: string): void {
    this.loginForm.patchValue({ email, password: 'test123' });
    this.onLogin();
  }
}