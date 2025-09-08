import { bookService } from "../services/bookService.js"
import { googleBookService } from "../services/googleBookService.js"
import { showSuccessMsg, showErrorMsg } from "../services/event-bus.service.js"

const { useState, useEffect, useRef } = React

export function BookAdd() {
    const [searchTerm, setSearchTerm] = useState('')
    const [searchResults, setSearchResults] = useState([])
    const [isSearching, setIsSearching] = useState(false)
    const debounceTimeoutRef = useRef(null)

    // Debounced search effect
    useEffect(() => {
        if (debounceTimeoutRef.current) {
            clearTimeout(debounceTimeoutRef.current)
        }

        if (searchTerm.trim()) {
            debounceTimeoutRef.current = setTimeout(() => {
                performSearch(searchTerm)
            }, 500) // 500ms debounce delay
        } else {
            setSearchResults([])
            setIsSearching(false)
        }

        return () => {
            if (debounceTimeoutRef.current) {
                clearTimeout(debounceTimeoutRef.current)
            }
        }
    }, [searchTerm])

    function performSearch(term) {
        setIsSearching(true)
        googleBookService.query(term)
            .then(results => {
                setSearchResults(results)
                setIsSearching(false)
            })
            .catch(err => {
                console.log('Search error:', err)
                setIsSearching(false)
                showErrorMsg('Search failed. Please try again.')
            })
    }

    function onAddBook(book) {
        bookService.addGoogleBook(book)
            .then(() => {
                showSuccessMsg(`Book "${book.title}" added successfully!`)
                console.log('Book added successfully:', book.title)
            })
            .catch(err => {
                if (err === 'Book already exists in database') {
                    showErrorMsg('This book is already in your library!')
                } else {
                    showErrorMsg('Failed to add book. Please try again.')
                }
                console.log('Error adding book:', err)
            })
    }

    function handleSearchChange({ target }) {
        setSearchTerm(target.value)
    }

    return (
        <section className="book-add">
            <h1>Add Books from Google</h1>
            
            {/* Search Input */}
            <div className="search-form">
                <div className="search-input-group">
                    <input 
                        type="text" 
                        value={searchTerm}
                        onChange={handleSearchChange}
                        placeholder="Search for books..."
                        className="search-input"
                    />
                    {isSearching && (
                        <div className="search-indicator">
                            <span>Searching...</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Search Results */}
            {searchResults.length > 0 && (
                <div className="search-results">
                    <h3>Search Results</h3>
                    <ul className="books-list">
                        {searchResults.map(book => (
                            <li key={book.id} className="book-item">
                                <span className="book-title">{book.title}</span>
                                <button 
                                    className="add-btn"
                                    onClick={() => onAddBook(book)}
                                >
                                    +
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {!searchTerm && (
                <div className="no-search">
                    <p>Enter a search term to find books from Google Books API</p>
                </div>
            )}
        </section>
    )
}
