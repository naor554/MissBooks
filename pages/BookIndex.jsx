import { BookFilter } from "../cmps/BookFilter.jsx"
import { BookList } from "../cmps/BookList.jsx"
import { bookService } from "../services/bookService.js"
import { showSuccessMsg, showErrorMsg } from "../services/event-bus.service.js"

const { useEffect, useState } = React
const { Link } = ReactRouterDOM


export function BookIndex() {

    const [books, setBooks] = useState(null)
    const [filterBy, setFilterBy] = useState(bookService.getDefaultFilter())

    useEffect(() => {
        loadBooks()
    }, [filterBy])

    function loadBooks() {
        bookService.query(filterBy)
            .then(setBooks)
            .catch(err => {
                console.log('Problems getting books:', err)
            })
    }

    function onRemoveBook(bookId) {
        bookService.remove(bookId)
            .then(() => {
                setBooks(books => books.filter(book => book.id !== bookId))
                showSuccessMsg('Book deleted successfully!')
            })
            .catch(err => {
                console.log('Problems removing book:', err)
                showErrorMsg('Failed to delete book. Please try again.')
            })
    }

    function onSetFilterBy(filterBy) {
        setFilterBy(prevFilter => ({ ...prevFilter, ...filterBy }))
    }


    if (!books) return <div>Loading...</div>


    return (
        <section className="book-index">
            <BookFilter onSetFilterBy={onSetFilterBy} filterBy={filterBy} />
            <BookList
                books={books}
                onRemoveBook={onRemoveBook}
            />
        </section>
    )

}