import { useState, useCallback } from 'react'
import { supabase } from '../supabase'
import Board from '../components/Board'

const WINNING_COMBOS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
  [0, 4, 8], [2, 4, 6],             // diagonals
]

function calculateWinner(squares) {
  for (const [a, b, c] of WINNING_COMBOS) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: [a, b, c] }
    }
  }
  return null
}

export default function Game({ session }) {
  const [squares, setSquares] = useState(Array(9).fill(null))
  const [xIsNext, setXIsNext] = useState(true)
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 })
  const [gameOver, setGameOver] = useState(false)

  const result = calculateWinner(squares)
  const winner = result?.winner
  const winLine = result?.line || []
  const isDraw = !winner && squares.every(Boolean)

  const handleClick = useCallback((index) => {
    if (squares[index] || gameOver) return

    const next = squares.slice()
    next[index] = xIsNext ? 'X' : 'O'
    setSquares(next)
    setXIsNext(!xIsNext)

    const newResult = calculateWinner(next)
    if (newResult) {
      setGameOver(true)
      setScores(s => ({ ...s, [newResult.winner]: s[newResult.winner] + 1 }))
    } else if (next.every(Boolean)) {
      setGameOver(true)
      setScores(s => ({ ...s, draws: s.draws + 1 }))
    }
  }, [squares, xIsNext, gameOver])

  const resetGame = () => {
    setSquares(Array(9).fill(null))
    setXIsNext(true)
    setGameOver(false)
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
  }

  let statusText = ''
  if (winner) {
    statusText = `Player ${winner} wins!`
  } else if (isDraw) {
    statusText = "It's a draw!"
  } else {
    statusText = `Player ${xIsNext ? 'X' : 'O'}'s turn`
  }

  const userEmail = session?.user?.email || 'Player'

  return (
    <div className="game-container">
      <header className="game-header">
        <div className="header-left">
          <span className="game-title">✕ ○  Tic-Tac-Toe</span>
        </div>
        <div className="header-right">
          <span className="user-email">{userEmail}</span>
          <button className="btn-signout" onClick={handleSignOut}>Sign Out</button>
        </div>
      </header>

      <main className="game-main">
        <div className="scoreboard">
          <div className="score-item score-x">
            <span className="score-label">X</span>
            <span className="score-value">{scores.X}</span>
          </div>
          <div className="score-item score-draw">
            <span className="score-label">Draws</span>
            <span className="score-value">{scores.draws}</span>
          </div>
          <div className="score-item score-o">
            <span className="score-label">O</span>
            <span className="score-value">{scores.O}</span>
          </div>
        </div>

        <div className={`status-banner ${winner ? 'winner' : isDraw ? 'draw' : ''}`}>
          {statusText}
        </div>

        <Board squares={squares} winLine={winLine} onSquareClick={handleClick} />

        {gameOver && (
          <button className="btn-primary btn-reset" onClick={resetGame}>
            Play Again
          </button>
        )}
      </main>
    </div>
  )
}
