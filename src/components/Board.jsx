export default function Board({ squares, winLine, onSquareClick }) {
  return (
    <div className="board">
      {squares.map((value, index) => {
        const isWinning = winLine.includes(index)
        return (
          <button
            key={index}
            className={`square ${value ? `square-${value.toLowerCase()}` : ''} ${isWinning ? 'square-win' : ''} ${!value ? 'square-empty' : ''}`}
            onClick={() => onSquareClick(index)}
            aria-label={`Square ${index + 1}${value ? `, ${value}` : ''}`}
          >
            {value}
          </button>
        )
      })}
    </div>
  )
}
