package com.revconnect.interaction.dto;

import java.time.LocalDateTime;
import java.util.Map;

public class CommentResponse {

    private Long id;
    private Long postId;
    private Long userId;
    private Long parentCommentId;
    private String content;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String username;
    private String fullName;
    private String profilePictureUrl;
    private Long likeCount;
    private boolean likedByCurrentUser;
    private java.util.List<CommentResponse> replies;
    private Map<String, Object> userDetails;

    public CommentResponse() {
    }

    private CommentResponse(Builder builder) {
        this.id = builder.id;
        this.postId = builder.postId;
        this.userId = builder.userId;
        this.parentCommentId = builder.parentCommentId;
        this.content = builder.content;
        this.createdAt = builder.createdAt;
        this.updatedAt = builder.updatedAt;
        this.username = builder.username;
        this.fullName = builder.fullName;
        this.profilePictureUrl = builder.profilePictureUrl;
        this.likeCount = builder.likeCount;
        this.likedByCurrentUser = builder.likedByCurrentUser;
        this.replies = builder.replies;
        this.userDetails = builder.userDetails;
    }

    // Getters
    public Long getId() {
        return id;
    }

    public Long getPostId() {
        return postId;
    }

    public Long getUserId() {
        return userId;
    }

    public String getContent() {
        return content;
    }

    public Long getParentCommentId() {
        return parentCommentId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public String getUsername() {
        return username;
    }

    public String getFullName() {
        return fullName;
    }

    public String getProfilePictureUrl() {
        return profilePictureUrl;
    }

    public Long getLikeCount() {
        return likeCount;
    }

    public boolean isLikedByCurrentUser() {
        return likedByCurrentUser;
    }

    public java.util.List<CommentResponse> getReplies() {
        return replies;
    }

    public Map<String, Object> getUserDetails() {
        return userDetails;
    }

    // Setters
    public void setId(Long id) {
        this.id = id;
    }

    public void setPostId(Long postId) {
        this.postId = postId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public void setParentCommentId(Long parentCommentId) {
        this.parentCommentId = parentCommentId;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public void setProfilePictureUrl(String profilePictureUrl) {
        this.profilePictureUrl = profilePictureUrl;
    }

    public void setLikeCount(Long likeCount) {
        this.likeCount = likeCount;
    }

    public void setLikedByCurrentUser(boolean likedByCurrentUser) {
        this.likedByCurrentUser = likedByCurrentUser;
    }

    public void setReplies(java.util.List<CommentResponse> replies) {
        this.replies = replies;
    }

    public void setUserDetails(Map<String, Object> userDetails) {
        this.userDetails = userDetails;
    }

    // Builder
    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long id;
        private Long postId;
        private Long userId;
        private Long parentCommentId;
        private String content;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private String username;
        private String fullName;
        private String profilePictureUrl;
        private Long likeCount;
        private boolean likedByCurrentUser;
        private java.util.List<CommentResponse> replies;
        private Map<String, Object> userDetails;

        public Builder id(Long id) {
            this.id = id;
            return this;
        }

        public Builder postId(Long postId) {
            this.postId = postId;
            return this;
        }

        public Builder userId(Long userId) {
            this.userId = userId;
            return this;
        }

        public Builder parentCommentId(Long parentCommentId) {
            this.parentCommentId = parentCommentId;
            return this;
        }

        public Builder content(String content) {
            this.content = content;
            return this;
        }

        public Builder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public Builder updatedAt(LocalDateTime updatedAt) {
            this.updatedAt = updatedAt;
            return this;
        }

        public Builder username(String username) {
            this.username = username;
            return this;
        }

        public Builder fullName(String fullName) {
            this.fullName = fullName;
            return this;
        }

        public Builder profilePictureUrl(String profilePictureUrl) {
            this.profilePictureUrl = profilePictureUrl;
            return this;
        }

        public Builder likeCount(Long likeCount) {
            this.likeCount = likeCount;
            return this;
        }

        public Builder likedByCurrentUser(boolean likedByCurrentUser) {
            this.likedByCurrentUser = likedByCurrentUser;
            return this;
        }

        public Builder replies(java.util.List<CommentResponse> replies) {
            this.replies = replies;
            return this;
        }

        public Builder userDetails(Map<String, Object> userDetails) {
            this.userDetails = userDetails;
            return this;
        }

        public CommentResponse build() {
            return new CommentResponse(this);
        }
    }
}
