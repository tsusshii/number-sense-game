import { StatusBar } from "expo-status-bar";
import { useMemo, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  Pressable,
  View,
} from "react-native";
import { dailyTips, categoryOptions, questions } from "./src/data/questions";
import type { Answer, AnswerRecord, CategoryFilter, GameStats, Question } from "./src/types";
import { buildRoundQuestions, getRank, getWeakCategory } from "./src/utils/game";

type Screen = "start" | "quiz" | "result";

const initialStats: GameStats = {
  score: 0,
  streak: 0,
  maxStreak: 0,
};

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

export default function App() {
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

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.screen}>
        {screen === "start" && (
          <View style={styles.card}>
            <View style={styles.tokenRow}>
              <Text style={[styles.token, styles.yellowToken]}>20%OFF</Text>
              <Text style={[styles.token, styles.greenToken]}>1個90円</Text>
              <Text style={[styles.token, styles.blueToken]}>0.75</Text>
            </View>

            <Text style={styles.eyebrow}>生活で使う数字の感覚</Text>
            <Text style={styles.title}>どっちがお得？数字感覚ゲーム</Text>
            <Text style={styles.lead}>
              割引、単価、割合、時給など、生活で使う数字の感覚を2択ゲームで鍛えよう
            </Text>

            <View style={styles.categoryPanel}>
              <Text style={styles.panelTitle}>カテゴリ</Text>
              {categoryOptions.map((category) => (
                <Pressable
                  key={category.value}
                  onPress={() => setSelectedCategory(category.value)}
                  style={[
                    styles.chip,
                    selectedCategory === category.value && styles.selectedChip,
                  ]}
                >
                  <Text style={styles.chipText}>{category.label}</Text>
                </Pressable>
              ))}
            </View>

            <PrimaryButton label="ゲームを始める" onPress={startGame} />
          </View>
        )}

        {screen === "quiz" && currentQuestion && (
          <QuizView
            currentIndex={currentIndex}
            question={currentQuestion}
            selectedAnswer={selectedAnswer}
            stats={stats}
            totalQuestions={roundQuestions.length}
            onAnswer={answerQuestion}
            onNext={goNext}
          />
        )}

        {screen === "result" && (
          <ResultView
            canReplay={canReplay}
            dailyTip={dailyTip}
            maxStreak={stats.maxStreak}
            records={records}
            score={stats.score}
            onBackToStart={backToStart}
            onReplay={canReplay ? startGame : backToStart}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function QuizView({
  currentIndex,
  totalQuestions,
  question,
  selectedAnswer,
  stats,
  onAnswer,
  onNext,
}: {
  currentIndex: number;
  totalQuestions: number;
  question: Question;
  selectedAnswer: Answer | null;
  stats: GameStats;
  onAnswer: (answer: Answer) => void;
  onNext: () => void;
}) {
  const hasAnswered = selectedAnswer !== null;
  const isCorrect = selectedAnswer === question.correctAnswer;
  const messagePool = isCorrect ? correctMessages : incorrectMessages;
  const feedbackMessage = messagePool[question.id % messagePool.length];

  const optionStyle = (answer: Answer) => {
    if (!hasAnswered) return styles.answerButton;
    if (answer === question.correctAnswer) return [styles.answerButton, styles.correctAnswer];
    if (answer === selectedAnswer) return [styles.answerButton, styles.incorrectAnswer];
    return [styles.answerButton, styles.mutedAnswer];
  };

  return (
    <View style={styles.card}>
      <View style={styles.topLine}>
        <Text style={styles.progress}>
          {currentIndex + 1} / {totalQuestions}
        </Text>
        <Text style={styles.categoryBadge}>{question.categoryLabel}</Text>
      </View>

      <View style={styles.scoreRow}>
        <Text style={styles.scoreText}>スコア：{stats.score}</Text>
        <Text style={styles.scoreText}>連続正解：{stats.streak}</Text>
      </View>

      <Text style={styles.question}>{question.question}</Text>

      <AnswerButton
        disabled={hasAnswered}
        label={question.optionA}
        mark="A"
        style={optionStyle("A")}
        onPress={() => onAnswer("A")}
      />
      <AnswerButton
        disabled={hasAnswered}
        label={question.optionB}
        mark="B"
        style={optionStyle("B")}
        onPress={() => onAnswer("B")}
      />

      {hasAnswered && (
        <View style={[styles.feedback, isCorrect ? styles.correctFeedback : styles.incorrectFeedback]}>
          <Text style={styles.feedbackTitle}>{feedbackMessage}</Text>
          <Text style={styles.feedbackText}>{question.explanation}</Text>
          <PrimaryButton label="次の問題へ" onPress={onNext} />
        </View>
      )}
    </View>
  );
}

function ResultView({
  records,
  score,
  maxStreak,
  dailyTip,
  canReplay,
  onReplay,
  onBackToStart,
}: {
  records: AnswerRecord[];
  score: number;
  maxStreak: number;
  dailyTip: string;
  canReplay: boolean;
  onReplay: () => void;
  onBackToStart: () => void;
}) {
  const accuracy = records.length === 0 ? 0 : Math.round((score / records.length) * 100);
  const wrongRecords = records.filter((record) => !record.isCorrect);
  const weakCategory = getWeakCategory(records);

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>結果</Text>
      <Text style={styles.title}>{getRank(score)}</Text>

      <View style={styles.metricGrid}>
        <Metric label="正解数" value={`${score} / ${records.length}`} />
        <Metric label="正答率" value={`${accuracy}%`} />
        <Metric label="最大連続正解" value={`${maxStreak}`} />
      </View>

      <Text style={styles.resultMessage}>
        買い物、割引、割合の感覚は、日常で少しずつ身につきます。もう一度プレイして数字の勘を育てましょう。
      </Text>

      <InfoBox label="今日のひとこと" text={dailyTip} tone="yellow" />
      <InfoBox
        label="今回の苦手カテゴリ"
        text={weakCategory ?? "今回は大きな苦手なし。いい調子です。"}
        tone="blue"
      />

      {wrongRecords.length > 0 && (
        <View style={styles.reviewList}>
          <Text style={styles.reviewTitle}>復習リスト</Text>
          {wrongRecords.map((record) => (
            <View key={record.question.id} style={styles.reviewItem}>
              <Text style={styles.reviewQuestion}>{record.question.question}</Text>
              <Text style={styles.reviewText}>
                正解：{record.question.correctAnswer}（
                {record.question.correctAnswer === "A"
                  ? record.question.optionA
                  : record.question.optionB}
                ）
              </Text>
              <Text style={styles.reviewText}>{record.question.explanation}</Text>
            </View>
          ))}
        </View>
      )}

      <PrimaryButton label="もう一度プレイ" onPress={onReplay} disabled={!canReplay} />
      <SecondaryButton label="スタートに戻る" onPress={onBackToStart} />
    </View>
  );
}

function PrimaryButton({
  label,
  disabled,
  onPress,
}: {
  label: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryButton,
        pressed && styles.pressed,
        disabled && styles.disabledButton,
      ]}
    >
      <Text style={styles.primaryButtonText}>{label}</Text>
    </Pressable>
  );
}

function SecondaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
      <Text style={styles.secondaryButtonText}>{label}</Text>
    </Pressable>
  );
}

function AnswerButton({
  mark,
  label,
  disabled,
  style,
  onPress,
}: {
  mark: Answer;
  label: string;
  disabled: boolean;
  style: object;
  onPress: () => void;
}) {
  return (
    <Pressable disabled={disabled} onPress={onPress} style={style}>
      <Text style={styles.answerMark}>{mark}</Text>
      <Text style={styles.answerText}>{label}</Text>
    </Pressable>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
    </View>
  );
}

function InfoBox({
  label,
  text,
  tone,
}: {
  label: string;
  text: string;
  tone: "yellow" | "blue";
}) {
  return (
    <View style={[styles.infoBox, tone === "yellow" ? styles.yellowBox : styles.blueBox]}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#eef7fb",
  },
  screen: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 14,
    backgroundColor: "#eef7fb",
  },
  card: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    gap: 16,
    padding: 20,
    borderRadius: 8,
    backgroundColor: "#ffffff",
    shadowColor: "#365b73",
    shadowOpacity: 0.15,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 4,
  },
  tokenRow: {
    flexDirection: "row",
    gap: 8,
  },
  token: {
    flex: 1,
    minHeight: 54,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 8,
    overflow: "hidden",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "900",
    color: "#263348",
  },
  yellowToken: {
    backgroundColor: "#fff8dd",
  },
  greenToken: {
    backgroundColor: "#edf8ed",
  },
  blueToken: {
    backgroundColor: "#dff0f8",
  },
  eyebrow: {
    color: "#27617d",
    fontSize: 14,
    fontWeight: "900",
  },
  title: {
    color: "#223044",
    fontSize: 30,
    fontWeight: "900",
    lineHeight: 38,
  },
  lead: {
    color: "#627084",
    fontSize: 16,
    lineHeight: 27,
  },
  categoryPanel: {
    gap: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: "#dce7ee",
    borderRadius: 8,
    backgroundColor: "#f7fbfd",
  },
  panelTitle: {
    color: "#27617d",
    fontSize: 14,
    fontWeight: "900",
  },
  chip: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderWidth: 2,
    borderColor: "#d8e6ee",
    borderRadius: 8,
    backgroundColor: "#ffffff",
  },
  selectedChip: {
    borderColor: "#f6dfa1",
    backgroundColor: "#fff8dd",
  },
  chipText: {
    color: "#324256",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
  },
  primaryButton: {
    minHeight: 54,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: "#2c7a9f",
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "900",
  },
  secondaryButton: {
    minHeight: 54,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    borderWidth: 2,
    borderColor: "#dce7ee",
    borderRadius: 8,
    backgroundColor: "#ffffff",
  },
  secondaryButtonText: {
    color: "#314259",
    fontSize: 16,
    fontWeight: "900",
  },
  disabledButton: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.86,
  },
  topLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  progress: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#dff0f8",
    color: "#27617d",
    fontWeight: "900",
  },
  categoryBadge: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#edf8ed",
    color: "#2c7a45",
    fontWeight: "900",
  },
  scoreRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#dce7ee",
  },
  scoreText: {
    color: "#627084",
    fontWeight: "800",
  },
  question: {
    color: "#223044",
    fontSize: 25,
    fontWeight: "900",
    lineHeight: 34,
  },
  answerButton: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderWidth: 2,
    borderColor: "#d8e6ee",
    borderRadius: 8,
    backgroundColor: "#ffffff",
  },
  correctAnswer: {
    borderColor: "#bfe8c6",
    backgroundColor: "#edf8ed",
  },
  incorrectAnswer: {
    borderColor: "#f2bcb5",
    backgroundColor: "#fff0ee",
  },
  mutedAnswer: {
    opacity: 0.62,
  },
  answerMark: {
    width: 44,
    height: 44,
    paddingTop: 9,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "#dff0f8",
    color: "#27617d",
    textAlign: "center",
    fontSize: 18,
    fontWeight: "900",
  },
  answerText: {
    flex: 1,
    color: "#223044",
    fontSize: 17,
    fontWeight: "800",
    lineHeight: 25,
  },
  feedback: {
    gap: 10,
    padding: 16,
    borderWidth: 1,
    borderRadius: 8,
  },
  correctFeedback: {
    borderColor: "#bfe8c6",
    backgroundColor: "#edf8ed",
  },
  incorrectFeedback: {
    borderColor: "#f2bcb5",
    backgroundColor: "#fff0ee",
  },
  feedbackTitle: {
    color: "#223044",
    fontSize: 17,
    fontWeight: "900",
  },
  feedbackText: {
    color: "#324256",
    fontSize: 15,
    lineHeight: 25,
  },
  metricGrid: {
    gap: 10,
  },
  metric: {
    gap: 6,
    padding: 14,
    borderWidth: 1,
    borderColor: "#dce7ee",
    borderRadius: 8,
    backgroundColor: "#ffffff",
  },
  metricLabel: {
    color: "#627084",
    fontSize: 13,
    fontWeight: "900",
  },
  metricValue: {
    color: "#27617d",
    fontSize: 28,
    fontWeight: "900",
  },
  resultMessage: {
    color: "#627084",
    fontSize: 15,
    lineHeight: 26,
  },
  infoBox: {
    gap: 8,
    padding: 14,
    borderWidth: 1,
    borderRadius: 8,
  },
  yellowBox: {
    borderColor: "#f6dfa1",
    backgroundColor: "#fff8dd",
  },
  blueBox: {
    borderColor: "#cde5f1",
    backgroundColor: "#dff0f8",
  },
  infoLabel: {
    color: "#627084",
    fontSize: 13,
    fontWeight: "900",
  },
  infoText: {
    color: "#223044",
    fontSize: 15,
    fontWeight: "800",
    lineHeight: 25,
  },
  reviewList: {
    gap: 10,
  },
  reviewTitle: {
    color: "#223044",
    fontSize: 20,
    fontWeight: "900",
  },
  reviewItem: {
    gap: 6,
    padding: 14,
    borderWidth: 1,
    borderColor: "#dce7ee",
    borderRadius: 8,
    backgroundColor: "#ffffff",
  },
  reviewQuestion: {
    color: "#223044",
    fontSize: 15,
    fontWeight: "900",
  },
  reviewText: {
    color: "#324256",
    fontSize: 14,
    lineHeight: 23,
  },
});
