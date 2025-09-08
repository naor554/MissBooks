import { bookService } from "../services/bookService.js"
import { showSuccessMsg, showErrorMsg } from "../services/event-bus.service.js"

const { useState } = React
const { useNavigate } = ReactRouterDOM

export function BookEdit() {
    const [book, setBook] = useState({
        title: '',
        price: ''
    })
    const navigate = useNavigate()

    function handleChange({ target }) {
        let { value, name: field } = target
        
        // Convert price to number
        if (field === 'price') {
            value = +value
        }
        
        setBook(prevBook => ({ ...prevBook, [field]: value }))
    }

    function onSaveBook(ev) {
        ev.preventDefault()
        
        // Validate required fields
        if (!book.title.trim()) {
            alert('Please enter a book title')
            return
        }
        
        if (!book.price || book.price <= 0) {
            showErrorMsg('Please enter a valid price')
            return
        }

        // Create book object with hardcoded data
        const newBook = {
            title: book.title,
            subtitle: 'A wonderful book', // Hardcoded
            authors: ['Anonymous Author'], // Hardcoded
            publishedDate: new Date().getFullYear(), // Current year
            description: 'This is a great book that you will enjoy reading. It contains fascinating stories and insights that will keep you engaged from start to finish.', // Hardcoded
            pageCount: 250, // Hardcoded
            categories: ['Fiction'], // Hardcoded
            thumbnail: 'http://coding-academy.org/books-photos/1.jpg', // Hardcoded
            language: 'en', // Hardcoded
            listPrice: {
                amount: book.price,
                currencyCode: 'EUR',
                isOnSale: Math.random() > 0.7 // Random sale status
            }
        }

        // Save the book
        bookService.save(newBook)
            .then(() => {
                showSuccessMsg('Book added successfully!')
                navigate('/book') // Navigate back to book list
            })
            .catch(err => {
                console.log('Error saving book:', err)
                showErrorMsg('Failed to add book. Please try again.')
            })
    }

    function onBack() {
        navigate('/book')
    }

    return (
        <section className="book-edit">
            <h1>Add New Book</h1>
            <form onSubmit={onSaveBook}>
                <div className="form-group">
                    <label htmlFor="title">Title *</label>
                    <input 
                        type="text" 
                        name="title" 
                        id="title" 
                        value={book.title}
                        onChange={handleChange}
                        placeholder="Enter book title"
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="price">Price (EUR) *</label>
                    <input 
                        type="number" 
                        name="price" 
                        id="price" 
                        value={book.price}
                        onChange={handleChange}
                        placeholder="Enter price"
                        min="0"
                        step="0.01"
                        required
                    />
                </div>

                <div className="form-info">
                    <p><em>* Other book details will be automatically generated</em></p>
                </div>

                <section className="btns">
                    <button type="submit" className="save-btn">Save Book</button>
                    <button type="button" className="back-btn" onClick={onBack}>Back to Books</button>
                </section>
            </form>
        </section>
    )
}