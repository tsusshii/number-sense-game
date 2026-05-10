import { useMemo, useState } from "react";
import { dailyTips, questions } from "./data/questions";
import { ResultScreen } from "./components/ResultScreen";
import { StartScreen } from "./components/StartScreen";
import { QuestionScreen } from "./components/QuestionScreen";
import type { Answer, AnswerRecord, CategoryFilter, GameStats, Question } from "./types";
import { buildRoundQuestions } from "./utils/game";

type Screen = "start" | "quiz" | "result";

const initialStats: GameStats = {
  score: 0,
  streak: 0,
  maxStreak: 0,
};

function App() {
  const [screen, setScreen] = useState<Screen>("start");
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("all");
  const [roundQuestions, setRoundQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<Answer | null>(null);
  const [stats, setStats] = useState<GameStats>(initialStats);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [dailyTip, setDailyTip] = useState(dailyTips[0]);

  const currentQuestion = roundQuestions[currentIndex];
  const canReplay = useMemo(() => roundQuestions.length > 0, [roundQuestions.length]);

  const startGame = () => {
    const nextQuestions = buildRoundQuestions(questions, selectedCategory);
    setRoundQuestions(nextQuestions);
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setStats(initialStats);
    setRecords([]);
    setDailyTip(dailyTips[Math.floor(Math.random() * dailyTips.length)]);
    setScreen("quiz");
  };

  const answerQuestion = (answer: Answer) => {
    if (!currentQuestion || selectedAnswer) return;

    const isCorrect = answer === currentQuestion.correctAnswer;
    const nextStreak = isCorrect ? stats.streak + 1 : 0;

    setSelectedAnswer(answer);
    setStats({
      score: stats.score + (isCorrect ? 1 : 0),
      streak: nextStreak,
      maxStreak: Math.max(stats.maxStreak, nextStreak),
    });
    setRecords((prev) => [
      ...prev,
      {
        question: currentQuestion,
        selectedAnswer: answer,
        isCorrect,
      },
    ]);
  };

  const goNext = () => {
    if (currentIndex + 1 >= roundQuestions.length) {
      setScreen("result");
      return;
    }

    setCurrentIndex((prev) => prev + 1);
    setSelectedAnswer(null);
  };

  const backToStart = () => {
    setScreen("start");
    setSelectedAnswer(null);
  };

  if (screen === "start") {
    return (
      <StartScreen
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        onStart={startGame}
      />
    );
  }

  if (screen === "result") {
    return (
      <ResultScreen
        dailyTip={dailyTip}
        maxStreak={stats.maxStreak}
        records={records}
        score={stats.score}
        onBackToStart={backToStart}
        onReplay={canReplay ? startGame : backToStart}
      />
    );
  }

  if (!currentQuestion) {
    return (
      <main className="screen">
        <section className="quiz-card">
          <h1>問題を準備できませんでした</h1>
          <button className="primary-button" onClick={backToStart} type="button">
            スタートに戻る
          </button>
        </section>
      </main>
    );
  }

  return (
    <QuestionScreen
      currentIndex={currentIndex}
      question={currentQuestion}
      selectedAnswer={selectedAnswer}
      stats={stats}
      totalQuestions={roundQuestions.length}
      onAnswer={answerQuestion}
      onNext={goNext}
    />
  );
}

export default App;
