import { bookService } from "../services/bookService.js"
import { LongTxt } from "../cmps/LongTxt.jsx"
import { AddReview } from "../cmps/AddReview.jsx"
import { ReviewsList } from "../cmps/ReviewsList.jsx"
import { showSuccessMsg, showErrorMsg } from "../services/event-bus.service.js"

const { useState, useEffect } = React
const { useParams, useNavigate, Link } = ReactRouterDOM

export function BookDetails() {
    const [book, setBook] = useState(null)
    const params = useParams()
    const navigate = useNavigate()

    useEffect(() => {
        loadBook()
    }, [params.bookId])

    function loadBook() {
        bookService.get(params.bookId)
            .then(book => {
                setBook(book)
            })
            .catch(err => {
                console.log('err:', err)
            })
    }

    if (!book) return <div className="loading">Loading book details...</div>

    function onBack() {
        navigate('/book')
    }

    function onReviewAdded() {
        loadBook() // Reload book to get updated reviews
    }

    function onReviewRemoved() {
        loadBook() // Reload book to get updated reviews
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
            
            {/* Add Review Section */}
            <div className="add-review-section">
                <AddReview bookId={params.bookId} onReviewAdded={onReviewAdded} />
            </div>
            
            {/* Reviews List Section */}
            <div className="reviews-list-section">
                <h3>Reviews ({book.reviews ? book.reviews.length : 0})</h3>
                <ReviewsList 
                    reviews={book.reviews} 
                    bookId={params.bookId} 
                    onReviewRemoved={onReviewRemoved} 
                />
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