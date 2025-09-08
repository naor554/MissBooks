import { utilService } from './util.service.js'
import { storageService } from './async-storage.service.js'

const BOOK_KEY = 'bookDB'
try {
    _createBooks()
} catch (error) {
    console.error('Error creating books:', error)
}

export const bookService = {
    query,
    get,
    remove,
    save,
    getDefaultFilter,
    addReview,
    removeReview,
    addGoogleBook
}

function query(filterBy = {}) {
    return storageService.query(BOOK_KEY)
        .then(books => {
            if (filterBy.txt) {
                const regExp = new RegExp(filterBy.txt, 'i')
                books = books.filter(book => regExp.test(book.title))
            }
            if (filterBy.maxPrice) {
                books = books.filter(book => book.listPrice.amount <= filterBy.maxPrice)
            }
            return books
        })
}

function get(bookId) {
    return storageService.get(BOOK_KEY, bookId)
        .then(book => _setNextPrevbookId(book))
}

function remove(bookId) {
    // return Promise.reject('Oh No!')
    return storageService.remove(BOOK_KEY, bookId)
}

function save(book) {
    if (book.id) {
        return storageService.put(BOOK_KEY, book)
    } else {
        return storageService.post(BOOK_KEY, book)
    }
}


function getDefaultFilter() {
    return { txt: '', maxPrice: null }
}

function addReview(bookId, review) {
    return storageService.get(BOOK_KEY, bookId)
        .then(book => {
            if (!book.reviews) {
                book.reviews = []
            }
            book.reviews.push(review)
            return storageService.put(BOOK_KEY, book)
        })
}

function removeReview(bookId, reviewId) {
    return storageService.get(BOOK_KEY, bookId)
        .then(book => {
            if (!book.reviews) return book
            book.reviews = book.reviews.filter(review => review.id !== reviewId)
            return storageService.put(BOOK_KEY, book)
        })
}

function addGoogleBook(googleBook) {
    try {
        // Check if book already exists by title
        return storageService.query(BOOK_KEY)
            .then(books => {
                const existingBook = books.find(book => 
                    book.title.toLowerCase() === googleBook.title.toLowerCase()
                )
                
                if (existingBook) {
                    return Promise.reject('Book already exists in database')
                }
                
                // Convert Google book format to our database format
                const newBook = {
                    id: utilService.makeId(),
                    title: googleBook.title,
                    subtitle: googleBook.subtitle || 'A wonderful book',
                    authors: googleBook.authors || ['Anonymous Author'],
                    publishedDate: googleBook.publishedDate || new Date().getFullYear(),
                    description: googleBook.description || 'This is a great book that you will enjoy reading.',
                    pageCount: googleBook.pageCount || 250,
                    categories: googleBook.categories || ['Fiction'],
                    thumbnail: googleBook.thumbnail || 'http://coding-academy.org/books-photos/1.jpg',
                    language: googleBook.language || 'en',
                listPrice: {
                    amount: (googleBook.listPrice && googleBook.listPrice.amount) || 100,
                    currencyCode: (googleBook.listPrice && googleBook.listPrice.currencyCode) || 'EUR',
                    isOnSale: Math.random() > 0.7
                }
                }
                
                return storageService.post(BOOK_KEY, newBook)
            })
    } catch (error) {
        console.error('Error in addGoogleBook:', error)
        return Promise.reject(error)
    }
}


function _setNextPrevbookId(book) {
    return query().then((books) => {
        const bookIdx = books.findIndex((currbook) => currbook.id === book.id)
        const nextbook = books[bookIdx + 1] ? books[bookIdx + 1] : books[0]
        const prevbook = books[bookIdx - 1] ? books[bookIdx - 1] : books[books.length - 1]
        book.nextBookId = nextbook.id
        book.prevBookId = prevbook.id
        return book
    })
}

function _createBooks() { 
    let books = utilService.loadFromStorage(BOOK_KEY)
    if (!books || !books.length) {
        const ctgs = ['Love', 'Fiction', 'Poetry', 'Computers', 'Religion'] 
        const books = [] 
        for (let i = 0; i < 20; i++) { 
            const book = { 
                id: utilService.makeId(), 
                title: utilService.makeLorem(2), 
                subtitle: utilService.makeLorem(4), 
                authors: [ 
                    utilService.makeLorem(1) 
                ], 
                publishedDate: utilService.getRandomIntInclusive(1950, 2024), 
                description: utilService.makeLorem(20), 
                pageCount: utilService.getRandomIntInclusive(20, 600), 
                categories: [ctgs[utilService.getRandomIntInclusive(0, ctgs.length - 1)]], 
                thumbnail: `http://coding-academy.org/books-photos/${i+1}.jpg`, 
                language: "en", 
                listPrice: { 
                    amount: utilService.getRandomIntInclusive(80, 500), 
                    currencyCode: "EUR", 
                    isOnSale: Math.random() > 0.7 
                } 
            } 
            books.push(book) 
        } 
        console.log('books', books)
        utilService.saveToStorage(BOOK_KEY, books)
    }
} 
