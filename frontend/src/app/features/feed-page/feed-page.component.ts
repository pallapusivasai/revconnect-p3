import { Component, OnInit, HostListener } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { PostService } from '../../core/services/post.service';
import { UserService, UserProfile } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { Post, Comment } from '../../shared/models/models';

@Component({
  selector: 'app-feed-page',
  templateUrl: './feed-page.component.html',
  styleUrls: ['./feed-page.component.css']
})
export class FeedPageComponent implements OnInit {

  posts: Post[] = [];
  page = 0; hasMore = false; loading = true; loadingMore = false;
  creatingPost = false; currentUserId = 0;
  newPostContent = ''; newPostImageUrl = ''; showImageInput = false;
  searchResults: UserProfile[] = []; searchQuery = '';
  currentUserInitial = '?';
  private searchSubject = new Subject<string>();

  constructor(
    private postService: PostService,
    private userService: UserService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.currentUserId = this.authService.getCurrentUserId() ?? 0;
    this.currentUserInitial = (this.authService.getCurrentUsername() || '?')[0].toUpperCase();
    this.loadFeed();
    this.searchSubject.pipe(
      debounceTime(400), distinctUntilChanged(),
      switchMap(q => q.trim() ? this.userService.searchUsers(q).pipe(catchError(() => of([]))) : of([]))
    ).subscribe(users => this.searchResults = users);
  }

  onSearch(value: string): void {
    this.searchQuery = value;
    if (!value.trim()) { this.searchResults = []; return; }
    this.searchSubject.next(value);
  }

  clearSearch(): void { this.searchQuery = ''; this.searchResults = []; }

  loadFeed(): void {
    this.page = 0; this.loading = true;
    this.postService.getFeed(0, 10).pipe(catchError(() => of({ posts: [], hasMore: false, page: 0, size: 10, totalElements: 0 }))).subscribe(res => {
      this.posts = (res.posts || []).map(p => this.enrichPost(p));
      this.hasMore = res.hasMore;
      this.loading = false;
    });
  }

  @HostListener('window:scroll')
  onScroll(): void {
    if (this.loadingMore || !this.hasMore) return;
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 300) this.loadMore();
  }

  loadMore(): void {
    if (this.loadingMore) return;
    this.loadingMore = true; this.page++;
    this.postService.getFeed(this.page, 10).subscribe({
      next: (res) => {
        this.posts = [...this.posts, ...(res.posts || []).map(p => this.enrichPost(p))];
        this.hasMore = res.hasMore; this.loadingMore = false;
      },
      error: () => { this.loadingMore = false; }
    });
  }

  createPost(): void {
    if (!this.newPostContent.trim()) return;
    this.creatingPost = true;
    this.postService.createPost({ content: this.newPostContent, imageUrl: this.newPostImageUrl || undefined }).subscribe({
      next: (post) => {
        this.posts.unshift(this.enrichPost(post));
        this.newPostContent = ''; this.newPostImageUrl = '';
        this.showImageInput = false; this.creatingPost = false;
      },
      error: () => { this.creatingPost = false; }
    });
  }

  private enrichPost(p: Post): Post {
    return {
      ...p,
      comments: (p.comments || []).map(comment => this.enrichComment(comment)),
      showComments: false,
      newComment: ''
    } as any;
  }

  private enrichComment(comment: Comment): Comment {
    return {
      ...comment,
      replyText: comment.replyText || '',
      showReplyBox: comment.showReplyBox || false,
      replies: (comment.replies || []).map(reply => this.enrichComment(reply))
    };
  }

  getPostAuthorId(post: Post): number | null {
    const authorId = post.author?.id ?? post.userId ?? null;
    return typeof authorId === 'number' && Number.isFinite(authorId) && authorId > 0 ? authorId : null;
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
      this.postService.getComments(post.id).pipe(catchError(() => of([]))).subscribe(comments => {
        post.comments = comments.map(comment => this.enrichComment(comment));
      });
    }
  }

  addComment(post: Post): void {
    const text = ((post as any).newComment || '').trim();
    if (!text) return;
    this.postService.addComment(post.id, text).pipe(catchError(() => of(null))).subscribe(comment => {
      if (comment) {
        post.comments = [this.enrichComment(comment), ...(post.comments || [])];
        post.commentCount++; (post as any).newComment = '';
      }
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

  deletePost(post: Post): void {
    if (!confirm('Delete this post?')) return;
    this.postService.deletePost(post.id).subscribe(() => {
      this.posts = this.posts.filter(p => p.id !== post.id);
    });
  }

  sharePost(post: Post): void {
    if (navigator.share) {
      navigator.share({ title: 'RevConnect Post', text: post.content });
    } else {
      navigator.clipboard?.writeText(post.content).then(() => alert('Copied to clipboard!'));
    }
  }

  getInitial(name: string): string { return (name || '?')[0].toUpperCase(); }

  trackById(index: number, post: Post): number { return post.id; }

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
