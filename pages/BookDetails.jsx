import { bookService } from "../services/bookService.js"
import { LongTxt } from "../cmps/LongTxt.jsx"
import { AddReview } from "../cmps/AddReview.jsx"
import { showSuccessMsg, showErrorMsg } from "../services/event-bus.service.js"

const { useState, useEffect } = React
const { useParams, useNavigate, Link } = ReactRouterDOM

export function BookDetails() {
    const [book, setBook] = useState(null)
    const [isLoading, setIsLoading] = useState(false)
    const params = useParams()
    const navigate = useNavigate()

    useEffect(() => {
        loadBook()
    }, [params.bookId])

    function loadBook() {
        setIsLoading(true)
        bookService.get(params.bookId)
            .then(book => {
                setBook(book)
                setIsLoading(false)
            })
            .catch(err => {
                console.log('err:', err)
                setIsLoading(false)
            })
    }

    if (!book || isLoading) return <div className="loading">Loading book details...</div>

    function onBack() {
        navigate('/book')
    }

    function onReviewAdded() {
        loadBook() // Reload book to get updated reviews
    }

    function onRemoveReview(reviewId) {
        bookService.removeReview(params.bookId, reviewId)
            .then(() => {
                showSuccessMsg('Review deleted successfully!')
                loadBook() // Reload book to get updated reviews
            })
            .catch(err => {
                console.log('Error removing review:', err)
                showErrorMsg('Failed to delete review. Please try again.')
            })
    }

    // Helper functions for reading level and vintage/new status
    function getReadingLevel(pageCount) {
        if (pageCount > 500) return 'Serious Reading'
        if (pageCount > 200) return 'Descent Reading'
        if (pageCount < 100) return 'Light Reading'
        return 'Regular Reading'
    }

    function getVintageStatus(publishedDate) {
        const currentYear = new Date().getFullYear()
        const yearsAgo = currentYear - publishedDate
        
        if (yearsAgo > 10) return 'Vintage'
        if (yearsAgo < 1) return 'New'
        return 'Regular'
    }

    function getPriceClass(amount) {
        if (amount > 150) return 'price-high'
        if (amount < 20) return 'price-low'
        return 'price-normal'
    }

    const readingLevel = getReadingLevel(book.pageCount)
    const vintageStatus = getVintageStatus(book.publishedDate)
    const priceClass = getPriceClass(book.listPrice.amount)

    return (
        <section className="book-details">
            <h1>{book.title}</h1>
            <h2>{book.subtitle}</h2>
            
            {/* Authors */}
            <div className="authors">
                <strong>Authors:</strong> {book.authors.join(', ')}
            </div>
            
            {/* Published Date and Vintage Status */}
            <div className="published-info">
                <strong>Published:</strong> {book.publishedDate} 
                <span className={`vintage-status ${vintageStatus.toLowerCase()}`}>
                    ({vintageStatus})
                </span>
            </div>
            
            {/* Page Count and Reading Level */}
            <div className="page-info">
                <strong>Pages:</strong> {book.pageCount} 
                <span className={`reading-level ${readingLevel.toLowerCase().replace(' ', '-')}`}>
                    ({readingLevel})
                </span>
            </div>
            
            {/* Categories */}
            <div className="categories">
                <strong>Categories:</strong> {book.categories.join(', ')}
            </div>
            
            {/* Language */}
            <div className="language">
                <strong>Language:</strong> {book.language.toUpperCase()}
            </div>
            
            {/* Price with color coding */}
            <div className="price-section">
                <strong>Price:</strong> 
                <span className={`price ${priceClass}`}>
                    {book.listPrice.amount} {book.listPrice.currencyCode}
                </span>
                {book.listPrice.isOnSale && (
                    <span className="on-sale-badge">On Sale!</span>
                )}
            </div>
            
            {/* Description with LongTxt component */}
            <div className="description">
                <strong>Description:</strong>
                <p>
                    <LongTxt txt={book.description} length={150} />
                </p>
            </div>
            
            {/* Thumbnail */}
            {book.thumbnail && (
                <div className="thumbnail">
                    <img src={book.thumbnail} alt={`${book.title} cover`} />
                </div>
            )}
            
            {/* Reviews Section */}
            <div className="reviews-section">
                <h3>Reviews ({book.reviews ? book.reviews.length : 0})</h3>
                
                {/* Add Review Form */}
                <AddReview bookId={params.bookId} onReviewAdded={onReviewAdded} />
                
                {/* Reviews List */}
                {book.reviews && book.reviews.length > 0 ? (
                    <div className="reviews-list">
                        {book.reviews.map(review => (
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
                                <button 
                                    className="delete-review-btn"
                                    onClick={() => onRemoveReview(review.id)}
                                >
                                    Delete Review
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="no-reviews">No reviews yet. Be the first to review this book!</p>
                )}
            </div>
            
            {/* Navigation buttons */}
            <div className="navigation">
                <button onClick={onBack}>Back to Books</button>
                <div className="book-navigation">
                    <button>
                        <Link to={`/book/${book.prevBookId}`}>Previous Book</Link>
                    </button>
                    <button>
                        <Link to={`/book/${book.nextBookId}`}>Next Book</Link>
                    </button>
                </div>
            </div>
        </section>
    )
}