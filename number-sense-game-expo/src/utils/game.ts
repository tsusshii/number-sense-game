import type { AnswerRecord, CategoryFilter, Question, QuestionCategory } from "../types";
import { categoryOptions } from "../data/questions";

export const questionCount = 10;

export function shuffleQuestions(source: Question[]): Question[] {
  return [...source].sort(() => Math.random() - 0.5);
}

export function buildRoundQuestions(
  questions: Question[],
  selectedCategory: CategoryFilter,
): Question[] {
  const filtered =
    selectedCategory === "all"
      ? questions
      : questions.filter((question) => question.category === selectedCategory);

  return shuffleQuestions(filtered).slice(0, questionCount);
}

export function getRank(score: number): string {
  if (score <= 3) return "数字感覚トレーニング中";
  if (score <= 6) return "生活数字ビギナー";
  if (score <= 8) return "数字感覚かなり良い";
  return "生活数字マスター";
}

export function getWeakCategory(records: AnswerRecord[]): string | null {
  const misses = records.filter((record) => !record.isCorrect);
  if (misses.length === 0) return null;

  const counts = misses.reduce<Record<QuestionCategory, number>>(
    (acc, record) => {
      acc[record.question.category] += 1;
      return acc;
    },
    {
      shopping: 0,
      unitPrice: 0,
      percentage: 0,
      timeWage: 0,
      fraction: 0,
    },
  );

  const [category] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return categoryOptions.find((option) => option.value === category)?.label ?? null;
}
