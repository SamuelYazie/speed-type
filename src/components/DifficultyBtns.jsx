export default function DifficultyBtns({ startGame, mode, setMode }) {
  return (
    <div className="difficultyBtns">
      <p className="difficultyHeader"> CHOOSE YOUR CHALLENGE </p>

      <div className="modePicker">
        <div className="modeOption">
          <button
            className={mode === 'timed' ? 'activeMode' : ''}
            onClick={() => setMode('timed')}
          >
            Timer
          </button>
          <p className="modeDescription">You have a countdown limit of 30s.</p>
        </div>

        <div className="modeOption">
          <button
            className={mode === 'stopWatch' ? 'activeMode' : ''}
            onClick={() => setMode('stopWatch')}
          >
            stop Watch
          </button>
          <p className="modeDescription">Your timer shows how long it takes to type 100 words.</p>
        </div>
      </div>

      <div className="difficultyOptions">
        <div className="difficultyCard easy">
          <button onClick={() => startGame(4, mode)}>
            <span>Easy</span>
          </button>
          <div className="difficultyLabel">
            4 letters
            <span>Perfect for beginners</span>
          </div>
        </div>

        <div className="difficultyCard medium">
          <button onClick={() => startGame(7, mode)}>
            <span>Medium</span>
          </button>
          <div className="difficultyLabel">
            7 letters
            <span>For intermediate players</span>
          </div>
        </div>

        <div className="difficultyCard hard">
          <button onClick={() => startGame(10, mode)}>
            <span>Hard</span>
          </button>
          <div className="difficultyLabel">
            10 letters
            <span>For typing masters</span>
          </div>
        </div>
      </div>
    </div>
  );
}