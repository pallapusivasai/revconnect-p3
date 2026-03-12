import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService, UserProfile } from '../../../core/services/user.service';
import { PostService } from '../../../core/services/post.service';
import { NetworkService } from '../../../core/services/network.service';
import { AuthService } from '../../../core/services/auth.service';
import { Post, Comment } from '../../../shared/models/models';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({ selector: 'app-profile-view', templateUrl: './profile-view.component.html', styleUrls: ['./profile-view.component.css'] })
export class ProfileViewComponent implements OnInit {
  profile: UserProfile | null = null;
  posts: Post[] = [];
  userId!: number; currentUserId = 0;
  isOwnProfile = false; isFollowing = false;
  followerCount = 0; followingCount = 0;
  loading = true; postsLoading = true; error = '';
  currentUserInitial = '?';

  constructor(
    private route: ActivatedRoute, private router: Router,
    private userService: UserService, private postService: PostService,
    private networkService: NetworkService, private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.currentUserId = this.authService.getCurrentUserId() ?? 0;
    this.currentUserInitial = (this.authService.getCurrentUsername() || '?')[0].toUpperCase();
    this.route.params.subscribe(params => {
      this.userId = Number(params['id']);
      if (!Number.isFinite(this.userId) || this.userId <= 0) {
        this.error = 'Invalid profile link.';
        this.loading = false;
        this.postsLoading = false;
        this.router.navigate(['/feed']);
        return;
      }
      this.isOwnProfile = this.userId === this.currentUserId;
      this.loadProfileData();
    });
  }

  loadProfileData(): void {
    this.loading = true; this.error = '';
    this.userService.getUserById(this.userId).subscribe({
      next: (profile) => { this.profile = profile; this.loading = false; this.loadPosts(); this.loadNetworkInfo(); },
      error: (err) => {
        this.error = err.status === 403 ? 'No permission to view this profile.' :
                     err.status === 404 ? 'Profile not found.' : 'Could not load profile.';
        this.loading = false;
      }
    });
  }

  loadPosts(): void {
    this.postsLoading = true;
    this.postService.getUserPosts(this.userId, 0, 20).pipe(catchError(() => of({ posts: [], hasMore: false, page: 0, size: 20, totalElements: 0 }))).subscribe(res => {
      this.posts = (res.posts || []).map(p => this.enrichPost(p));
      this.postsLoading = false;
    });
  }

  private enrichPost(post: Post): Post {
    return {
      ...post,
      comments: (post.comments || []).map(comment => this.enrichComment(comment)),
      showComments: false,
      newComment: ''
    };
  }

  private enrichComment(comment: Comment): Comment {
    return {
      ...comment,
      replyText: comment.replyText || '',
      showReplyBox: comment.showReplyBox || false,
      replies: (comment.replies || []).map(reply => this.enrichComment(reply))
    };
  }

  loadNetworkInfo(): void {
    this.networkService.getFollowerCount(this.userId).pipe(catchError(() => of(0))).subscribe(c => this.followerCount = c as number);
    this.networkService.getFollowingCount(this.userId).pipe(catchError(() => of(0))).subscribe(c => this.followingCount = c as number);
    if (!this.isOwnProfile) {
      this.networkService.isFollowing(this.userId).pipe(catchError(() => of(false))).subscribe(f => this.isFollowing = f as boolean);
    }
  }

  toggleFollow(): void {
    if (this.isFollowing) {
      this.networkService.unfollow(this.userId).pipe(catchError(() => of(null))).subscribe(() => {
        this.isFollowing = false; this.followerCount = Math.max(0, this.followerCount - 1);
      });
    } else {
      this.networkService.follow(this.userId).pipe(catchError(() => of(null))).subscribe(() => {
        this.isFollowing = true; this.followerCount++;
      });
    }
  }

  toggleLike(post: Post): void {
    if (post.likedByCurrentUser) {
      this.postService.unlikePost(post.id).pipe(catchError(() => of(null))).subscribe(() => {
        post.likedByCurrentUser = false; post.likeCount = Math.max(0, post.likeCount - 1);
      });
    } else {
      this.postService.likePost(post.id).pipe(catchError((err) => {
        if (err?.status === 409) {
          return of('already-liked');
        }
        return of(null);
      })).subscribe(result => {
        if (result === null) return;
        if (!post.likedByCurrentUser) {
          post.likedByCurrentUser = true;
          post.likeCount++;
        }
      });
    }
  }

  toggleComments(post: Post): void {
    (post as any).showComments = !(post as any).showComments;
    if ((post as any).showComments && (!post.comments || post.comments.length === 0)) {
      this.postService.getComments(post.id).pipe(catchError(() => of([]))).subscribe(c => post.comments = c.map(comment => this.enrichComment(comment)));
    }
  }

  addComment(post: Post): void {
    const text = ((post as any).newComment || '').trim();
    if (!text) return;
    this.postService.addComment(post.id, text).pipe(catchError(() => of(null))).subscribe(c => {
      if (c) { post.comments = [this.enrichComment(c), ...(post.comments || [])]; post.commentCount++; (post as any).newComment = ''; }
    });
  }

  toggleCommentLike(comment: Comment): void {
    const request$ = comment.likedByCurrentUser
      ? this.postService.unlikeComment(comment.id)
      : this.postService.likeComment(comment.id);

    request$.pipe(catchError(() => of(null))).subscribe(() => {
      comment.likedByCurrentUser = !comment.likedByCurrentUser;
      comment.likeCount = Math.max(0, comment.likeCount + (comment.likedByCurrentUser ? 1 : -1));
    });
  }

  toggleReplyBox(comment: Comment): void {
    comment.showReplyBox = !comment.showReplyBox;
  }

  addReply(post: Post, comment: Comment): void {
    const text = (comment.replyText || '').trim();
    if (!text) return;

    this.postService.replyToComment(comment.id, text).pipe(catchError(() => of(null))).subscribe(reply => {
      if (reply) {
        comment.replies = [...(comment.replies || []), this.enrichComment(reply)];
        comment.replyText = '';
        comment.showReplyBox = false;
        post.commentCount++;
      }
    });
  }

  deleteComment(post: Post, comment: Comment): void {
    if (!confirm('Delete this comment?')) return;

    const removedCount = this.countCommentTree(comment);
    this.postService.deleteComment(comment.id).pipe(catchError(() => of(null))).subscribe(result => {
      if (result === null) return;
      post.comments = this.removeComment(post.comments || [], comment.id);
      post.commentCount = Math.max(0, post.commentCount - removedCount);
    });
  }

  private removeComment(comments: Comment[], commentId: number): Comment[] {
    return comments
      .filter(comment => comment.id !== commentId)
      .map(comment => ({
        ...comment,
        replies: this.removeComment(comment.replies || [], commentId)
      }));
  }

  private countCommentTree(comment: Comment): number {
    return 1 + (comment.replies || []).reduce((total, reply) => total + this.countCommentTree(reply), 0);
  }

  editProfile(): void { this.router.navigate(['/profile', this.userId, 'edit']); }

  getInitial(name: string): string { return (name || '?')[0].toUpperCase(); }
  trackById(_: number, p: Post): number { return p.id; }

  getCoverGradient(): string {
    const role = this.profile?.role;
    if (role === 'CREATOR') return 'linear-gradient(135deg, #7C3AED, #EC4899)';
    if (role === 'BUSINESS') return 'linear-gradient(135deg, #059669, #0EA5E9)';
    return 'linear-gradient(135deg, #4F46E5, #7C3AED)';
  }

  getRoleBadge(): string {
    const r = this.profile?.role;
    if (r === 'CREATOR') return '🎨 Creator';
    if (r === 'BUSINESS') return '🏢 Business';
    return '👤 Personal';
  }

  get joinedDate(): string {
    if (!this.profile?.createdAt) return '';
    return new Date(this.profile.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  timeAgo(dateStr: string): string {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return days < 7 ? `${days}d ago` : new Date(dateStr).toLocaleDateString();
  }
}
