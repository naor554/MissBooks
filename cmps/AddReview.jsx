import { bookService } from "../services/bookService.js"
import { showSuccessMsg, showErrorMsg } from "../services/event-bus.service.js"

const { useState } = React

export function AddReview({ bookId, onReviewAdded }) {
    const [review, setReview] = useState({
        fullname: '',
        rating: 5,
        readAt: new Date().toISOString().split('T')[0] // Today's date as default
    })

    function handleChange({ target }) {
        const { value, name: field } = target
        setReview(prevReview => ({ ...prevReview, [field]: value }))
    }

    function onSaveReview(ev) {
        ev.preventDefault()
        
        // Validate required fields
        if (!review.fullname.trim()) {
            showErrorMsg('Please enter your full name')
            return
        }
        
        if (!review.readAt) {
            showErrorMsg('Please select a read date')
            return
        }

        // Convert rating to number
        const reviewData = {
            ...review,
            rating: +review.rating,
            id: Date.now() + Math.random() // Simple ID generation
        }

        // Save the review
        bookService.addReview(bookId, reviewData)
            .then(() => {
                showSuccessMsg('Review added successfully!')
                // Reset form
                setReview({
                    fullname: '',
                    rating: 5,
                    readAt: new Date().toISOString().split('T')[0]
                })
                // Notify parent component to refresh reviews
                onReviewAdded()
            })
            .catch(err => {
                console.log('Error saving review:', err)
                showErrorMsg('Failed to add review. Please try again.')
            })
    }

    // Generate star options for rating dropdown
    const starOptions = []
    for (let i = 1; i <= 5; i++) {
        starOptions.push(
            <option key={i} value={i}>
                {'★'.repeat(i) + '☆'.repeat(5-i)} ({i} star{i !== 1 ? 's' : ''})
            </option>
        )
    }

    return (
        <section className="add-review">
            <h3>Add Your Review</h3>
            <form onSubmit={onSaveReview}>
                <div className="form-group">
                    <label htmlFor="fullname">Your Name *</label>
                    <input 
                        type="text" 
                        name="fullname" 
                        id="fullname" 
                        value={review.fullname}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="rating">Rating *</label>
                    <select 
                        name="rating" 
                        id="rating" 
                        value={review.rating}
                        onChange={handleChange}
                        required
                    >
                        {starOptions}
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="readAt">Read Date *</label>
                    <input 
                        type="date" 
                        name="readAt" 
                        id="readAt" 
                        value={review.readAt}
                        onChange={handleChange}
                        required
                    />
                </div>

                <button type="submit" className="save-review-btn">Add Review</button>
            </form>
        </section>
    )
}
