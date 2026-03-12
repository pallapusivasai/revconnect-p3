import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User, UserRole } from '../../shared/models/models';

export interface UserProfile {
  id: number;
  email: string;
  username: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  bio?: string;
  profilePictureUrl?: string;
  location?: string;
  website?: string;
  role: string;
  displayName?: string;
  category?: string;
  contactEmail?: string;
  contactPhone?: string;
  businessAddress?: string;
  createdAt?: string;
}

@Injectable({ providedIn: 'root' })
export class UserService {

  private readonly API = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  getCurrentUserProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.API}/profile`);
  }

  updateProfile(data: Partial<UserProfile>): Observable<UserProfile> {
    return this.http.put<UserProfile>(`${this.API}/profile`, data);
  }

  getUserById(userId: number): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.API}/${userId}`);
  }

  getAllUsers(): Observable<UserProfile[]> {
    return this.http.get<UserProfile[]>(this.API);
  }

  searchUsers(query: string): Observable<UserProfile[]> {
    return this.http.get<UserProfile[]>(`${this.API}/search?q=${encodeURIComponent(query)}`);
  }

  followUser(userId: number): Observable<any> {
    return this.http.post(`${environment.apiUrl}/network/follow/${userId}`, {});
  }

  unfollowUser(userId: number): Observable<any> {
    return this.http.delete(`${environment.apiUrl}/network/follow/${userId}`);
  }
}
