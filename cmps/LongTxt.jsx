const { useState } = React

export function LongTxt({ txt, length = 100 }) {
    const [isExpanded, setIsExpanded] = useState(false)
    
    // If text is shorter than the length, just display it
    if (txt.length <= length) {
        return <span>{txt}</span>
    }
    
    const displayText = isExpanded ? txt : txt.substring(0, length)
    const shouldShowToggle = txt.length > length
    
    return (
        <span>
            {displayText}
            {shouldShowToggle && (
                <span>
                    {!isExpanded && '...'}
                    <button 
                        className="read-more-btn"
                        onClick={() => setIsExpanded(!isExpanded)}
                    >
                        {isExpanded ? ' Read Less' : ' Read More'}
                    </button>
                </span>
            )}
        </span>
    )
}
