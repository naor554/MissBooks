import { bookService } from "../services/bookService.js"
import { showSuccessMsg, showErrorMsg } from "../services/event-bus.service.js"

const { useState } = React

export function ReviewsList({ reviews, bookId, onReviewRemoved }) {
    function onRemoveReview(reviewId) {
        bookService.removeReview(bookId, reviewId)
            .then(() => {
                showSuccessMsg('Review deleted successfully!')
                onReviewRemoved()
            })
            .catch(err => {
                console.log('Error removing review:', err)
                showErrorMsg('Failed to delete review. Please try again.')
            })
    }

    if (!reviews || reviews.length === 0) {
        return (
            <div className="reviews-list">
                <p className="no-reviews">No reviews yet. Be the first to review this book!</p>
            </div>
        )
    }

    return (
        <div className="reviews-list">
            {reviews.map(review => (
                <div key={review.id} className="review-item">
                    <div className="review-header">
                        <div className="reviewer-info">
                            <strong>{review.fullname}</strong>
                            <div className="rating">
                                {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                            </div>
                        </div>
                        <div className="review-date">
                            Read on: {new Date(review.readAt).toLocaleDateString()}
                        </div>
                    </div>
                    <button onClick={() => onRemoveReview(review.id)}>
                        Delete Review
                    </button>
                </div>
            ))}
        </div>
    )
}
