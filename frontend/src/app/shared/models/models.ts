// ─── User Models ────────────────────────────────────────────────────────

export type UserRole = 'PERSONAL' | 'CREATOR' | 'BUSINESS';
export type PrivacyType = 'PUBLIC' | 'PRIVATE';

export interface User {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  bio?: string;
  profilePictureUrl?: string;
  location?: string;
  website?: string;
  role: UserRole;
  displayName?: string;
  category?: string;
  contactEmail?: string;
  contactPhone?: string;
  businessAddress?: string;
  followerCount: number;
  followingCount: number;
  connectionCount: number;
  postCount: number;
  isFollowing: boolean;
  isConnected: boolean;
  createdAt: string;
}

// ─── Auth Models ────────────────────────────────────────────────────────

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  role?: UserRole;
}

export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken?: string;
  tokenType: string;
  userId: number;
  username: string;
  email: string;
  role: string;
  firstName?: string;
  lastName?: string;
}

// ─── Post Models ────────────────────────────────────────────────────────

export type PostType = 'TEXT' | 'IMAGE' | 'REPOST';

export interface Post {
  id: number;
  userId?: number;
  author?: User;
  content: string;
  imageUrl?: string;
  type?: PostType;
  likeCount: number;
  commentCount: number;
  likedByCurrentUser: boolean;
  createdAt: string;
  updatedAt?: string;
  comments?: Comment[];
  newComment?: string;
  showComments?: boolean;
}

export interface CreatePostRequest {
  content: string;
  imageUrl?: string;
  type?: PostType;
}

// ─── Comment Models ──────────────────────────────────────────────────────

export interface Comment {
  id: number;
  content: string;
  userId: number;
  parentCommentId?: number | null;
  username?: string;
  fullName?: string;
  profilePictureUrl?: string;
  postId: number;
  likeCount: number;
  likedByCurrentUser: boolean;
  createdAt: string;
  updatedAt?: string;
  showReplyBox?: boolean;
  replyText?: string;
  replies?: Comment[];
}

// ─── Notification Models ─────────────────────────────────────────────────

export type NotificationType =
  | 'CONNECTION_REQUEST' | 'CONNECTION_ACCEPTED' | 'NEW_FOLLOWER'
  | 'POST_LIKED' | 'POST_COMMENTED' | 'POST_SHARED'
  | 'COMMENT_LIKED' | 'COMMENT_REPLIED';

export interface Notification {
  id: number;
  userId?: number;
  type: NotificationType;
  message: string;
  referenceId?: number;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationCount {
  total: number;
  unread: number;
}

// ─── Connection Models ────────────────────────────────────────────────────

export type ConnectionStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export interface Connection {
  id: number;
  requesterId: number;
  requesterUsername?: string;
  requesterFullName?: string;
  addresseeId: number;
  addresseeUsername?: string;
  addresseeFullName?: string;
  status: ConnectionStatus;
  createdAt?: string;
}

// ─── API Response Wrapper ──────────────────────────────────────────────

export interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data: T;
  statusCode?: number;
  timestamp?: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}
