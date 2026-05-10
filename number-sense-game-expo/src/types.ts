export type QuestionCategory =
  | "shopping"
  | "unitPrice"
  | "percentage"
  | "timeWage"
  | "fraction";

export type CategoryFilter = QuestionCategory | "all";

export type Answer = "A" | "B";

export type Question = {
  id: number;
  category: QuestionCategory;
  categoryLabel: string;
  question: string;
  optionA: string;
  optionB: string;
  correctAnswer: Answer;
  explanation: string;
};

export type AnswerRecord = {
  question: Question;
  selectedAnswer: Answer;
  isCorrect: boolean;
};

export type GameStats = {
  score: number;
  streak: number;
  maxStreak: number;
};
