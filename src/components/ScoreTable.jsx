import React from 'react';

export default function ScoreTable({ scoresArray, mode }) {
  const modeScores = scoresArray.filter(score => score.mode === mode);
  
  return (
    <div className="scoreTable">
      <h2>HIGH SCORES</h2>
      <ul className="scoreboard">
        {modeScores.map((score, index) => (
          <li key={index}>
            {mode === 'untimed' 
              ? `#${index + 1}: ${score.timeTaken}s`
              : `#${index + 1}: ${score.hits} words ${score.percentage}%` 
            }
          </li>
        ))}
      </ul>
    </div>
  );
}