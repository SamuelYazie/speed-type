import React from "react";
import { useEffect, useState, useRef } from "react";
import ScoreTable from "./ScoreTable.jsx";
import DifficultyBtns from "./DifficultyBtns.jsx";

function App() {
  const countdownSound = useRef(
    new Audio("./assets/sound/mixkit-short-race-countdown-926.wav")
  );

  const correctAnswer = useRef(
    new Audio("./assets/sound/mixkit-correct-answer-tone-2870.wav")
  );

  const tickingClock = useRef(
    new Audio("./assets/sound/mixkit-bell-tick-tock-timer-1046.wav")
  );

  const gameSound = useRef(
    new Audio("./assets/sound/Sakura-Girl-Beach-chosic.com_.mp3")
  );

  const mouseClick = useRef(
    new Audio("./assets/sound/Mouse-Click-00-c-FesliyanStudios.com.mp3")
  );

  const [scoresArray, setScoresArray] = useState(
    JSON.parse(localStorage.getItem('scores')) || []
  );
  
  const [started, setStarted] = useState(false);
  const [gameVisible, setGameVisible] = useState(false);
  const [btnVisible, setBtnVisible] = useState(true);
  const [diffBtnVisible, setDiffBtnVisible] = useState(false);
  const [countDown, setCountDown] = useState('');
  const [word, setWord] = useState('');
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [mode, setMode] = useState('timed');
  const [timer, setTimer] = useState(30);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [animateScore, setAnimateScore] = useState(false);
  const [totalWords, setTotalWords] = useState(0);



  const [shuffledWords, setShuffledWords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const loadingStartTime = useRef(0);

  useEffect(() => {
    loadingStartTime.current = Date.now();
  }, []);

  const scoreRef = useRef(0);

  useEffect(() => {
    if(!gameVisible || gameOver) return;


    // Timed mode: count down.
    if (mode === 'timed') {
      const interval = setInterval(() => {
        setTimer(prev => {
          if(prev <= 1){
            clearInterval(interval);
            endGame();
            return 0;
          }
          if (prev === 11) {
            tickingClock.current.play();
          }
          return prev - 1;
        });
      }, 1000);
      
      return () => clearInterval(interval);
    }

    // Untimed mode: count up elapsed seconds.
    const interval = setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [gameVisible, gameOver, mode]);



  useEffect(() => {
    const img = new Image();
    img.src = "/assets/img/cool_gaming_background_4k_by_skullbreaker000_dehn7hz-fullview.jpg";
    img.onload = () => {
      const elapsed = Date.now() - loadingStartTime.current;
      const remaining = 3000 - elapsed;
      
      if (remaining > 0) {
        setTimeout(() => setIsLoading(false), remaining);
      } else {
        setIsLoading(false);
      }
    };
    img.onerror = () => {
      setTimeout(() => setIsLoading(false), 2000);
    };
  }, []);

  function shuffleArray(array) {
    return [...array].sort(() => Math.random() - 0.5);
  }

  async function fetchWords(gameLevel) {
    const wordLength = "?".repeat(gameLevel);
    
    const response = await fetch(
      `https://api.datamuse.com/words?sp=${wordLength}&max=100`
    );
    
    const data = await response.json();
    const words = data.map(word => word.word);


    setTotalWords(words.length);
    const shuffled = shuffleArray(words);
    setShuffledWords(shuffled);
    return shuffled; 
  }
  
  function setDifficulty() {
    mouseClick.current.play();
    setBtnVisible(false);
    setDiffBtnVisible(true);
  }

  function saveScore(score, mode, elapsedSeconds = null) {
    const gameData = {
      hits: score,
      percentage: totalWords > 0 ? ((score / totalWords) * 100).toFixed(2) : 0,
      mode: mode, 
      timeTaken: elapsedSeconds  
    };

    const updatedScores = [...scoresArray, gameData];
    
    localStorage.setItem("scores", JSON.stringify(updatedScores));
    setScoresArray(updatedScores);
  }

  async function startGame(gameLevel, selectedMode = 'timed') {
    mouseClick.current.play();
    setMode(selectedMode);
    setDiffBtnVisible(false);
    
    const words = await fetchWords(gameLevel);
    
    if (!words || words.length === 0) {
      console.error("No words fetched!");
      return;
    }
    
    let count = 3;
    
    const interval = setInterval(() => {
      countdownSound.current.play();
      
      if (count > 0) {
        setCountDown(count);
        count--;
      } 
      else {
        gameSound.current.play();
        clearInterval(interval);
        setCountDown('');
        
        const wordsLeft = [...words];
        const firstWord = wordsLeft.pop();
        setWord(firstWord);
        setShuffledWords(wordsLeft);
        
        scoreRef.current = 0;
        setScore(0);
        if (selectedMode === 'timed') {
          setTimer(30);
        } else {
          setTimer(0);
          setElapsedSeconds(0);
        }
        setGameOver(false);
        setGameVisible(true);
        setStarted(true);
      }
    }, 1000);
  }


  function endGame() {
    gameSound.current.pause();
    tickingClock.current.pause();
    setGameOver(true);
    
    if (mode === 'untimed') {
      saveScore(scoreRef.current, mode, elapsedSeconds);
    } else {
      saveScore(scoreRef.current, mode, null); 
    }
  }

  function nextWord() {
    if (mode === 'untimed' && scoreRef.current >= 100) {
      endGame();
      return;
    }

    if (shuffledWords.length === 0) {
      endGame();
      return;
    }

    const wordsLeft = [...shuffledWords];
    const next = wordsLeft.pop();

    setWord(next);
    setInput('');
    setShuffledWords(wordsLeft);
  }

  function resetGame() {
    scoreRef.current = 0;
    setScore(0);
    setTimer(30);
    setElapsedSeconds(0);
    setInput('');
    setWord('');
    setGameOver(false);
    setGameVisible(false);
    setStarted(false);
    setBtnVisible(true);
    setDiffBtnVisible(false);
    setCountDown('');
    setShuffledWords([]);
    setMode('timed');
  }

  function handleInput(e) {
    const value = e.target.value;
    setInput(value);

    if (value === word) {
      correctAnswer.current.play();
      scoreRef.current += 1;
      setScore(scoreRef.current);
      setAnimateScore(true);
      setTimeout(() => setAnimateScore(false), 500);
      nextWord();
    }
  }

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-typing-container">
          <p className="loading-typing">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {!started && (
        <div className="startPage">
          <p className="countDown">
            {countDown}
          </p>
          {btnVisible && (
            <button 
              className="startBtn"
              onClick={setDifficulty}
            >
              <span>Start game!</span>
            </button>
          )}
          {diffBtnVisible && (
            <DifficultyBtns
              startGame={startGame}
              mode={mode}
              setMode={setMode}
            />
          )}
        </div>
      )}

      {gameVisible && (
        <div className="everything">
          <p className={`timer ${mode === 'timed' && timer <= 10 ? 'flash' : ''}`}>
            {mode === 'timed' ? `Time: ${timer}s` : `Time: ${elapsedSeconds}s`}
          </p>
          <div className="game-container">
            <h1 className="your-text-class">
              {"Word Timer".split("").map((char, index) => (
                <span
                  key={index}
                  style={{
                    animationDelay: `0.${index + 1}s`
                  }}
                >
                  {char}
                </span>
              ))}
            </h1>
            {!gameOver ? (
              <>
                <p className="word-display">
                  {word ? word.split("").map((char, index) => (
                    <span
                      key={index}
                      className={
                        input[index] === char
                          ? "matched-letter"
                          : ""
                      }
                    >
                      {char}
                    </span>
                  )) : "Loading..."}
                </p>
                <input
                  className="user-input"
                  value={input}
                  onChange={handleInput}
                  autoFocus
                  disabled={!word}
                />
                <p className={`score ${animateScore ? 'score-animation' : ''}`}>
                  {`Hits: ${score}`}
                </p>
              </>
            ) : (
              <>
                <ScoreTable scoresArray={scoresArray} mode={mode} />
                <p className="game-over">
                  Game Over!
                </p>
                <button className="reset" onClick={resetGame}>
                  Reset
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default App;
