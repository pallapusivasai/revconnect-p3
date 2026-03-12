import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Post, CreatePostRequest, Comment } from '../../shared/models/models';

export interface FeedResponse {
  posts: Post[];
  page: number;
  size: number;
  totalElements: number;
  hasMore: boolean;
}

interface BackendFeedResponse {
  posts?: Post[];
  page?: number;
  size?: number;
  totalElements?: number;
  hasMore?: boolean;
  currentPage?: number;
  pageSize?: number;
  totalPages?: number;
}

interface BackendCommentResponse {
  id: number;
  content: string;
  userId: number;
  postId: number;
  parentCommentId?: number | null;
  username?: string;
  fullName?: string;
  profilePictureUrl?: string;
  likeCount?: number;
  likedByCurrentUser?: boolean;
  createdAt: string;
  updatedAt?: string;
  replies?: BackendCommentResponse[];
  userDetails?: {
    username?: string;
    fullName?: string;
    profilePictureUrl?: string;
  };
}

@Injectable({ providedIn: 'root' })
export class PostService {

  private readonly API = `${environment.apiUrl}/posts`;

  constructor(private http: HttpClient) {}

  createPost(data: CreatePostRequest): Observable<Post> {
    return this.http.post<Post>(this.API, data);
  }

  getPost(id: number): Observable<Post> {
    return this.http.get<Post>(`${this.API}/${id}`);
  }

  updatePost(id: number, data: Partial<Post>): Observable<Post> {
    return this.http.put<Post>(`${this.API}/${id}`, data);
  }

  deletePost(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`);
  }

  getUserPosts(userId: number, page = 0, size = 10): Observable<FeedResponse> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<BackendFeedResponse>(`${this.API}/user/${userId}`, { params }).pipe(
      map((response) => this.normalizeFeedResponse(response, page, size))
    );
  }

  getFeed(page = 0, size = 10): Observable<FeedResponse> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<BackendFeedResponse>(`${this.API}/feed`, { params }).pipe(
      map((response) => this.normalizeFeedResponse(response, page, size))
    );
  }

  likePost(postId: number): Observable<any> {
    return this.http.post(`${environment.apiUrl}/interactions/likes`, { postId });
  }

  unlikePost(postId: number): Observable<any> {
    return this.http.delete(`${environment.apiUrl}/interactions/likes/${postId}`);
  }

  addComment(postId: number, content: string): Observable<Comment> {
    return this.http.post<BackendCommentResponse>(`${environment.apiUrl}/interactions/comments`, { postId, content }).pipe(
      map((response) => this.normalizeComment(response))
    );
  }

  getComments(postId: number, page = 0): Observable<Comment[]> {
    const params = new HttpParams().set('page', page);
    return this.http.get<BackendCommentResponse[]>(`${environment.apiUrl}/interactions/comments/post/${postId}`, { params }).pipe(
      map((comments) => (comments || []).map((comment) => this.normalizeComment(comment)))
    );
  }

  deleteComment(commentId: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/interactions/comments/${commentId}`);
  }

  replyToComment(commentId: number, content: string): Observable<Comment> {
    return this.http.post<BackendCommentResponse>(`${environment.apiUrl}/interactions/comments/${commentId}/reply`, { content }).pipe(
      map((response) => this.normalizeComment(response))
    );
  }

  likeComment(commentId: number): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/interactions/comments/${commentId}/likes`, {});
  }

  unlikeComment(commentId: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/interactions/comments/${commentId}/likes`);
  }

  private normalizeFeedResponse(response: BackendFeedResponse | null | undefined, page: number, size: number): FeedResponse {
    const posts = response?.posts ?? [];
    const normalizedPage = response?.page ?? response?.currentPage ?? page;
    const normalizedSize = response?.size ?? response?.pageSize ?? size;
    const totalElements = response?.totalElements ?? posts.length;
    const hasMore = response?.hasMore ?? (
      typeof response?.totalPages === 'number'
        ? normalizedPage + 1 < response.totalPages
        : posts.length === normalizedSize
    );

    return {
      posts,
      page: normalizedPage,
      size: normalizedSize,
      totalElements,
      hasMore
    };
  }

  private normalizeComment(comment: BackendCommentResponse | null | undefined): Comment {
    const userDetails = comment?.userDetails ?? {};

    return {
      id: comment?.id ?? 0,
      content: comment?.content ?? '',
      userId: comment?.userId ?? 0,
      postId: comment?.postId ?? 0,
      parentCommentId: comment?.parentCommentId ?? null,
      username: comment?.username ?? userDetails.username ?? 'User',
      fullName: comment?.fullName ?? userDetails.fullName,
      profilePictureUrl: comment?.profilePictureUrl ?? userDetails.profilePictureUrl,
      likeCount: comment?.likeCount ?? 0,
      likedByCurrentUser: comment?.likedByCurrentUser ?? false,
      createdAt: comment?.createdAt ?? '',
      updatedAt: comment?.updatedAt,
      replyText: '',
      showReplyBox: false,
      replies: (comment?.replies ?? []).map((reply) => this.normalizeComment(reply))
    };
  }
}
