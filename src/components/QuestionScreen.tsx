import type { Answer, GameStats, Question } from "../types";

const correctMessages = [
  "正解！いい感覚です",
  "ナイス！生活で使える数字感覚です",
  "その調子！",
];

const incorrectMessages = [
  "惜しい！考え方は近いです",
  "ここで覚えればOKです",
  "数字の感覚が少しずつ育っています",
];

type QuestionScreenProps = {
  currentIndex: number;
  totalQuestions: number;
  question: Question;
  selectedAnswer: Answer | null;
  stats: GameStats;
  onAnswer: (answer: Answer) => void;
  onNext: () => void;
};

export function QuestionScreen({
  currentIndex,
  totalQuestions,
  question,
  selectedAnswer,
  stats,
  onAnswer,
  onNext,
}: QuestionScreenProps) {
  const hasAnswered = selectedAnswer !== null;
  const isCorrect = selectedAnswer === question.correctAnswer;
  const messagePool = isCorrect ? correctMessages : incorrectMessages;
  const feedbackMessage = messagePool[question.id % messagePool.length];

  const getOptionClass = (answer: Answer) => {
    if (!hasAnswered) return "answer-button";
    if (answer === question.correctAnswer) return "answer-button is-correct";
    if (answer === selectedAnswer) return "answer-button is-incorrect";
    return "answer-button is-muted";
  };

  return (
    <main className="screen">
      <section className="quiz-card">
        <div className="quiz-topline">
          <span className="progress-label">
            {currentIndex + 1} / {totalQuestions}
          </span>
          <span className="category-badge">{question.categoryLabel}</span>
        </div>

        <div className="score-row">
          <span>スコア：{stats.score}</span>
          <span>連続正解：{stats.streak}</span>
        </div>

        <h2>{question.question}</h2>

        <div className="answers" aria-label="選択肢">
          <button
            className={getOptionClass("A")}
            disabled={hasAnswered}
            onClick={() => onAnswer("A")}
            type="button"
          >
            <span className="answer-mark">A</span>
            <span>{question.optionA}</span>
          </button>
          <button
            className={getOptionClass("B")}
            disabled={hasAnswered}
            onClick={() => onAnswer("B")}
            type="button"
          >
            <span className="answer-mark">B</span>
            <span>{question.optionB}</span>
          </button>
        </div>

        {hasAnswered && (
          <div className={`feedback ${isCorrect ? "feedback-correct" : "feedback-incorrect"}`}>
            <p className="feedback-title">{feedbackMessage}</p>
            <p>{question.explanation}</p>
            <button className="primary-button next-button" onClick={onNext} type="button">
              次の問題へ
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
