package com.revconnect.interaction.service;

import com.revconnect.interaction.client.NotificationClient;
import com.revconnect.interaction.client.NotificationClient.NotificationRequest;
import com.revconnect.interaction.client.UserClient;
import com.revconnect.interaction.dto.CommentRequest;
import com.revconnect.interaction.dto.CommentResponse;
import com.revconnect.interaction.entity.Comment;
import com.revconnect.interaction.entity.CommentLike;
import com.revconnect.interaction.repository.CommentLikeRepository;
import com.revconnect.interaction.repository.CommentRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final CommentLikeRepository commentLikeRepository;
    private final UserClient userClient;
    private final NotificationClient notificationClient;

    public CommentService(CommentRepository commentRepository,
                          CommentLikeRepository commentLikeRepository,
                          UserClient userClient,
                          NotificationClient notificationClient) {
        this.commentRepository = commentRepository;
        this.commentLikeRepository = commentLikeRepository;
        this.userClient = userClient;
        this.notificationClient = notificationClient;
    }

    @Transactional
    public CommentResponse addComment(CommentRequest request, Long userId) {
        if (request.getParentCommentId() != null) {
            Comment parent = commentRepository.findById(request.getParentCommentId())
                    .orElseThrow(() -> new IllegalArgumentException("Parent comment not found"));

            if (!parent.getPostId().equals(request.getPostId())) {
                throw new IllegalArgumentException("Reply must belong to the same post");
            }
        }

        Comment comment = Comment.builder()
                .postId(request.getPostId())
                .userId(userId)
                .parentCommentId(request.getParentCommentId())
                .content(request.getContent())
                .build();

        Comment savedComment = commentRepository.save(comment);

        // Send notification asynchronously
        try {
            Map<String, Object> actor = userClient.getUserDetails(userId);
            String username = String.valueOf(actor.getOrDefault("username", "Someone"));
            notificationClient.sendNotification(new NotificationRequest(
                    savedComment.getUserId(),
                    request.getParentCommentId() == null ? "POST_COMMENTED" : "COMMENT_REPLIED",
                    request.getParentCommentId() == null
                            ? username + " commented on your post"
                            : username + " replied to your comment",
                    request.getParentCommentId() == null ? savedComment.getPostId() : request.getParentCommentId()
            ));
        } catch (Exception e) {
            // Log but don't fail the comment operation
            System.err.println("Failed to send comment notification: " + e.getMessage());
        }

        return mapToResponse(savedComment, userId, new HashMap<>());
    }

    @Transactional
    public CommentResponse updateComment(Long commentId, String content, Long userId) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new IllegalArgumentException("Comment not found"));

        if (!comment.getUserId().equals(userId)) {
            throw new IllegalStateException("User not authorized to update this comment");
        }

        comment.setContent(content);
        Comment updatedComment = commentRepository.save(comment);

        return mapToResponse(updatedComment, userId, new HashMap<>());
    }

    @Transactional
    public void deleteComment(Long commentId, Long userId) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new IllegalArgumentException("Comment not found"));

        if (!comment.getUserId().equals(userId)) {
            throw new IllegalStateException("User not authorized to delete this comment");
        }

        deleteCommentChildren(commentId);
        commentLikeRepository.deleteByCommentId(commentId);
        commentRepository.delete(comment);
    }

    public List<CommentResponse> getComments(Long postId, Long currentUserId) {
        List<Comment> comments = commentRepository.findByPostIdOrderByCreatedAtAsc(postId);
        Map<Long, List<Comment>> childrenByParent = comments.stream()
                .filter(comment -> comment.getParentCommentId() != null)
                .collect(Collectors.groupingBy(Comment::getParentCommentId));

        Map<Long, Map<String, Object>> userDetailsCache = new HashMap<>();

        return comments.stream()
                .filter(comment -> comment.getParentCommentId() == null)
                .map(comment -> mapToResponse(comment, currentUserId, userDetailsCache, childrenByParent))
                .collect(Collectors.toList());
    }

    public Long getCommentCount(Long postId) {
        return commentRepository.countByPostId(postId);
    }

    @Transactional
    public CommentResponse replyToComment(Long commentId, String content, Long userId) {
        Comment parent = commentRepository.findById(commentId)
                .orElseThrow(() -> new IllegalArgumentException("Comment not found"));

        CommentRequest request = CommentRequest.builder()
                .postId(parent.getPostId())
                .parentCommentId(parent.getId())
                .content(content)
                .build();

        return addComment(request, userId);
    }

    @Transactional
    public void likeComment(Long commentId, Long userId) {
        if (!commentRepository.existsById(commentId)) {
            throw new IllegalArgumentException("Comment not found");
        }
        if (commentLikeRepository.existsByCommentIdAndUserId(commentId, userId)) {
            throw new IllegalStateException("Comment already liked by user");
        }

        CommentLike commentLike = CommentLike.builder()
                .commentId(commentId)
                .userId(userId)
                .build();

        commentLikeRepository.save(commentLike);

        try {
            Comment comment = commentRepository.findById(commentId)
                    .orElseThrow(() -> new IllegalArgumentException("Comment not found"));
            Map<String, Object> actor = userClient.getUserDetails(userId);
            String username = String.valueOf(actor.getOrDefault("username", "Someone"));
            notificationClient.sendNotification(new NotificationRequest(
                    comment.getUserId(),
                    "COMMENT_LIKED",
                    username + " liked your comment",
                    commentId
            ));
        } catch (Exception e) {
            System.err.println("Failed to send comment like notification: " + e.getMessage());
        }
    }

    @Transactional
    public void unlikeComment(Long commentId, Long userId) {
        if (!commentLikeRepository.existsByCommentIdAndUserId(commentId, userId)) {
            throw new IllegalStateException("Comment like not found");
        }

        commentLikeRepository.deleteByCommentIdAndUserId(commentId, userId);
    }

    private void deleteCommentChildren(Long parentCommentId) {
        List<Comment> children = commentRepository.findByParentCommentIdOrderByCreatedAtAsc(parentCommentId);
        for (Comment child : children) {
            deleteCommentChildren(child.getId());
            commentLikeRepository.deleteByCommentId(child.getId());
            commentRepository.delete(child);
        }
    }

    private CommentResponse mapToResponse(Comment comment, Long currentUserId, Map<Long, Map<String, Object>> userDetailsCache) {
        return mapToResponse(comment, currentUserId, userDetailsCache, Map.of());
    }

    private CommentResponse mapToResponse(
            Comment comment,
            Long currentUserId,
            Map<Long, Map<String, Object>> userDetailsCache,
            Map<Long, List<Comment>> childrenByParent) {
        Map<String, Object> userDetails = userDetailsCache.computeIfAbsent(comment.getUserId(), this::fetchUserDetails);
        List<CommentResponse> replies = childrenByParent.getOrDefault(comment.getId(), List.of()).stream()
                .map(child -> mapToResponse(child, currentUserId, userDetailsCache, childrenByParent))
                .collect(Collectors.toCollection(ArrayList::new));

        return CommentResponse.builder()
                .id(comment.getId())
                .postId(comment.getPostId())
                .userId(comment.getUserId())
                .parentCommentId(comment.getParentCommentId())
                .content(comment.getContent())
                .createdAt(comment.getCreatedAt())
                .updatedAt(comment.getUpdatedAt())
                .username((String) userDetails.getOrDefault("username", "Unknown User"))
                .fullName((String) userDetails.get("fullName"))
                .profilePictureUrl((String) userDetails.get("profilePictureUrl"))
                .likeCount(commentLikeRepository.countByCommentId(comment.getId()))
                .likedByCurrentUser(currentUserId != null && commentLikeRepository.existsByCommentIdAndUserId(comment.getId(), currentUserId))
                .replies(replies)
                .userDetails(userDetails)
                .build();
    }

    private Map<String, Object> fetchUserDetails(Long userId) {
        try {
            return userClient.getUserDetails(userId);
        } catch (Exception e) {
            Map<String, Object> fallback = new HashMap<>();
            fallback.put("id", userId);
            fallback.put("username", "Unknown User");
            fallback.put("fullName", "User " + userId);
            return fallback;
        }
    }
}
