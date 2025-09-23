// Fichier: auth.service.ts
// Chemin: src/app/services/auth.service.ts

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { HttpClient, HttpErrorResponse } from '@angular/common/http'; 
import { tap, catchError } from 'rxjs/operators'; 

export interface AuthUser {
    id: number;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    avatar?: string;
    isActive: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface RegisterData {
    username: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
}

// Interface de réponse d'authentification (doit correspondre à AuthResponse du backend)
interface AuthResponse {
    success: boolean;
    message: string;
    user?: AuthUser;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly apiUrl = 'http://localhost:8081/api/auth';
    private currentUserSubject = new BehaviorSubject<AuthUser | null>(null);
    public currentUser$ = this.currentUserSubject.asObservable();

    constructor(private http: HttpClient) { 
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUserSubject.next(JSON.parse(savedUser));
        }
    }

    login(email: string, password: string): Observable<AuthResponse> {
        const loginPayload = { email, password };
      
        return this.http.post<AuthResponse>(`${this.apiUrl}/login`, loginPayload).pipe(
            tap((response: AuthResponse) => {
                if (response.success && response.user) {
                    this.setCurrentUser(response.user);
                } else {
                    this.logout(); 
                }
            }),
            catchError(this.handleError) // Gérer les erreurs HTTP (par exemple, 401 Unauthorized, 500 Internal Server Error)
        );
    }

    register(userData: RegisterData): Observable<AuthResponse> { 
      
        return this.http.post<AuthResponse>(`${this.apiUrl}/register`, userData).pipe(
            tap((response: AuthResponse) => {
               
                if (response.success) {
                    console.log('Inscription réussie côté frontend (via HTTP)', response.user);
                   
                }
            }),
            catchError(this.handleError)
        );
    }

    logout(): void {
        localStorage.removeItem('currentUser');
        this.currentUserSubject.next(null);
    }

    private setCurrentUser(user: AuthUser): void {
        localStorage.setItem('currentUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
    }

    getCurrentUser(): AuthUser | null {
        return this.currentUserSubject.value;
    }

    getCurrentUserId(): number | null {
        const user = this.getCurrentUser();
        return user ? user.id : null;
    }

    getCurrentUserInfo(): string {
        const user = this.getCurrentUser();
        return user ? `${user.firstName} ${user.lastName}` : 'Utilisateur';
    }

    isLoggedIn(): boolean {
        return this.getCurrentUser() !== null;
    }

    isAuthenticated(): boolean {
        return this.isLoggedIn();
    }

    private handleError(error: HttpErrorResponse): Observable<AuthResponse> {
        let errorMessage = 'Une erreur inconnue est survenue!';
        if (error.error instanceof ErrorEvent) {
            // Erreur côté client
            errorMessage = `Erreur: ${error.error.message}`;
        } else {
           
            if (error.error && error.error.message) {
                errorMessage = error.error.message; // Utilise le message d'erreur du backend
            } else if (error.status === 401) {
                errorMessage = 'Email ou mot de passe incorrect.';
            } else if (error.status === 409) {
                errorMessage = 'Cet email ou nom d\'utilisateur est déjà utilisé.';
            } else {
                errorMessage = `Code d'erreur ${error.status}: ${error.message}`;
            }
        }
        console.error(errorMessage);
        // Retourne un Observable avec un AuthResponse indiquant l'échec
        return throwError(() => ({ success: false, message: errorMessage }));
    }
}