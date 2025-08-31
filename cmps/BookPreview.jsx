
export function BookPreview({ book }) {

    const { title, thumbnail, authors, listPrice } = book
    return (
        <article className="book-preview">
            <img src={thumbnail} alt={`${title} cover`} />
            <div className="book-info">
                <h3 className="book-title">{title}</h3>
                <p className="book-author">{authors.join(', ')}</p>
                <p className="book-price">{listPrice.amount} {listPrice.currencyCode}</p>
            </div>
        </article>
    )
}