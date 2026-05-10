import type { AnswerRecord } from "../types";
import { getRank, getWeakCategory } from "../utils/game";

type ResultScreenProps = {
  records: AnswerRecord[];
  score: number;
  maxStreak: number;
  dailyTip: string;
  onReplay: () => void;
  onBackToStart: () => void;
};

export function ResultScreen({
  records,
  score,
  maxStreak,
  dailyTip,
  onReplay,
  onBackToStart,
}: ResultScreenProps) {
  const accuracy = Math.round((score / records.length) * 100);
  const wrongRecords = records.filter((record) => !record.isCorrect);
  const weakCategory = getWeakCategory(records);

  return (
    <main className="screen">
      <section className="result-card">
        <p className="eyebrow">結果</p>
        <h1>{getRank(score)}</h1>

        <div className="result-grid">
          <div className="metric">
            <span>正解数</span>
            <strong>
              {score} / {records.length}
            </strong>
          </div>
          <div className="metric">
            <span>正答率</span>
            <strong>{accuracy}%</strong>
          </div>
          <div className="metric">
            <span>最大連続正解</span>
            <strong>{maxStreak}</strong>
          </div>
        </div>

        <p className="result-message">
          買い物、割引、割合の感覚は、日常で少しずつ身につきます。もう一度プレイして数字の勘を育てましょう。
        </p>

        <div className="tip-box">
          <span>今日のひとこと</span>
          <p>{dailyTip}</p>
        </div>

        <div className="weak-box">
          <span>今回の苦手カテゴリ</span>
          <p>{weakCategory ?? "今回は大きな苦手なし。いい調子です。"}</p>
        </div>

        {wrongRecords.length > 0 && (
          <div className="review-list">
            <h2>復習リスト</h2>
            {wrongRecords.map((record) => (
              <article className="review-item" key={record.question.id}>
                <p className="review-question">{record.question.question}</p>
                <p>
                  正解：{record.question.correctAnswer}（
                  {record.question.correctAnswer === "A"
                    ? record.question.optionA
                    : record.question.optionB}
                  ）
                </p>
                <p>{record.question.explanation}</p>
              </article>
            ))}
          </div>
        )}

        <div className="result-actions">
          <button className="primary-button" onClick={onReplay} type="button">
            もう一度プレイ
          </button>
          <button className="secondary-button" onClick={onBackToStart} type="button">
            スタートに戻る
          </button>
        </div>
      </section>
    </main>
  );
}
