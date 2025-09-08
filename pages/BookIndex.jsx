import { BookFilter } from "../cmps/BookFilter.jsx"
import { BookList } from "../cmps/BookList.jsx"
import { bookService } from "../services/bookService.js"
import { showSuccessMsg, showErrorMsg } from "../services/event-bus.service.js"

const { useEffect, useState } = React
const { Link } = ReactRouterDOM


export function BookIndex() {

    const [books, setBooks] = useState(null)
    const [filterBy, setFilterBy] = useState({ txt: '', maxPrice: null })

    useEffect(() => {
        // Delay the service call to ensure it's loaded
        const timer = setTimeout(() => {
            try {
                if (bookService && bookService.query) {
                    bookService.query(filterBy)
                        .then(setBooks)
                        .catch(err => {
                            console.log('Problems getting books:', err)
                        })
                } else {
                    console.error('bookService is not available')
                }
            } catch (error) {
                console.error('Error in useEffect:', error)
            }
        }, 100)
        
        return () => clearTimeout(timer)
    }, [filterBy])

    function onRemoveBook(bookId) {
        // Delay the service call to ensure it's loaded
        setTimeout(() => {
            if (bookService && bookService.remove) {
                bookService.remove(bookId)
                    .then(() => {
                        setBooks(books => books.filter(book => book.id !== bookId))
                        showSuccessMsg('Book deleted successfully!')
                    })
                    .catch(err => {
                        console.log('Problems removing book:', err)
                        showErrorMsg('Failed to delete book. Please try again.')
                    })
            } else {
                console.error('bookService is not available')
                showErrorMsg('Service not available. Please refresh the page.')
            }
        }, 100)
    }

    function onSetFilterBy(filterBy) {
        setFilterBy(prevFilter => ({ ...prevFilter, ...filterBy }))
    }

    if (!books) return <div>Loading...</div>

    return (
        <section className="book-index">
            <BookFilter onSetFilterBy={onSetFilterBy} filterBy={filterBy} />
            
            <div className="add-buttons-container">
                <div className="add-buttons">
                    <Link 
                        to="/book/edit"
                        className="add-btn manual-btn"
                        title="Add Book Manually"
                    >
                        ✏️
                    </Link>
                    <Link 
                        to="/book/add"
                        className="add-btn google-btn"
                        title="Add Book from Google"
                    >
                        🔍
                    </Link>
                </div>
            </div>

            <BookList
                books={books}
                onRemoveBook={onRemoveBook}
            />
        </section>
    )
}