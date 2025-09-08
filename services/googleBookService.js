// Hardcoded Google Books API response for development
// This prevents API blocking during development

export const googleBookService = {
    query
}

function query(searchTerm) {
    // Google Books API call without API key (limited but works)
    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(searchTerm)}&maxResults=10`
    
    return fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            return response.json()
        })
        .then(data => {
            return (data.items && data.items.map(item => ({
                id: item.id,
                title: item.volumeInfo.title || 'Unknown Title',
                subtitle: item.volumeInfo.subtitle || '',
                authors: item.volumeInfo.authors || ['Unknown Author'],
                publishedDate: item.volumeInfo.publishedDate ? 
                    parseInt(item.volumeInfo.publishedDate.split('-')[0]) : 
                    new Date().getFullYear(),
                description: item.volumeInfo.description || 'No description available.',
                pageCount: item.volumeInfo.pageCount || 250,
                categories: item.volumeInfo.categories || ['General'],
                thumbnail: (item.volumeInfo.imageLinks && item.volumeInfo.imageLinks.thumbnail) || 
                    'http://coding-academy.org/books-photos/1.jpg',
                language: item.volumeInfo.language || 'en',
                listPrice: {
                    amount: (item.saleInfo && item.saleInfo.listPrice && item.saleInfo.listPrice.amount) || 20,
                    currencyCode: (item.saleInfo && item.saleInfo.listPrice && item.saleInfo.listPrice.currencyCode) || 'USD'
                }
            }))) || []
        })
        .catch(error => {
            console.error('Google Books API error:', error)
            // Fallback to hardcoded data if API fails
            return getFallbackData(searchTerm)
        })
}

function getFallbackData(searchTerm) {
    // Fallback hardcoded data if API fails
    const sampleResults = [
        {
            id: 'google-1',
            title: 'The Three Yugoslavias',
            subtitle: 'State-Building and Legitimation, 1918-2005',
            authors: ['Sabrina P. Ramet'],
            publishedDate: 2006,
            description: 'This book examines the three Yugoslav states and their efforts to build state legitimacy.',
            pageCount: 816,
            categories: ['History', 'Politics'],
            thumbnail: 'http://books.google.com/books/content?id=1&printsec=frontcover&img=1&zoom=1',
            language: 'en',
            listPrice: {
                amount: 45,
                currencyCode: 'USD'
            }
        },
        {
            id: 'google-2',
            title: 'The Three U.S.-Mexico Border Wars',
            subtitle: 'Drugs, Immigration, and Homeland Security',
            authors: ['Tony Payan'],
            publishedDate: 2016,
            description: 'An examination of the three major conflicts along the U.S.-Mexico border.',
            pageCount: 200,
            categories: ['Politics', 'History'],
            thumbnail: 'http://books.google.com/books/content?id=2&printsec=frontcover&img=1&zoom=1',
            language: 'en',
            listPrice: {
                amount: 35,
                currencyCode: 'USD'
            }
        },
        {
            id: 'google-3',
            title: 'The Three Musketeers',
            subtitle: 'A Romance',
            authors: ['Alexandre Dumas'],
            publishedDate: 1844,
            description: 'The classic adventure novel following d\'Artagnan and the three musketeers.',
            pageCount: 625,
            categories: ['Fiction', 'Adventure'],
            thumbnail: 'http://books.google.com/books/content?id=3&printsec=frontcover&img=1&zoom=1',
            language: 'en',
            listPrice: {
                amount: 12,
                currencyCode: 'USD'
            }
        }
    ]

    // Filter results based on search term
    return sampleResults.filter(book => 
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.subtitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.authors.some(author => author.toLowerCase().includes(searchTerm.toLowerCase()))
    )
}
