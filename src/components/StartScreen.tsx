import { categoryOptions } from "../data/questions";
import type { CategoryFilter } from "../types";

type StartScreenProps = {
  selectedCategory: CategoryFilter;
  onCategoryChange: (category: CategoryFilter) => void;
  onStart: () => void;
};

export function StartScreen({
  selectedCategory,
  onCategoryChange,
  onStart,
}: StartScreenProps) {
  return (
    <main className="screen start-screen">
      <section className="hero-card">
        <div className="number-scene" aria-hidden="true">
          <span className="token token-yellow">20%OFF</span>
          <span className="token token-green">1個90円</span>
          <span className="token token-blue">0.75</span>
        </div>
        <p className="eyebrow">生活で使う数字の感覚</p>
        <h1>どっちがお得？数字感覚ゲーム</h1>
        <p className="lead">
          割引、単価、割合、時給など、生活で使う数字の感覚を2択ゲームで鍛えよう
        </p>

        <div className="category-panel" aria-label="カテゴリ選択">
          <p className="panel-title">カテゴリ</p>
          <div className="category-grid">
            {categoryOptions.map((category) => (
              <button
                className={`chip ${selectedCategory === category.value ? "is-selected" : ""}`}
                key={category.value}
                onClick={() => onCategoryChange(category.value)}
                type="button"
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>

        <button className="primary-button" onClick={onStart} type="button">
          ゲームを始める
        </button>
      </section>
    </main>
  );
}
