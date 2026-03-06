import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  CheckCircle2,
  XCircle,
  MinusCircle,
  BarChart3,
  RotateCcw,
  Home,
  ChevronDown,
  ChevronUp,
  BookOpen,
  AlertTriangle,
} from "lucide-react";
import type { SimulationAttempt } from "@shared/schema";

interface ExamResult {
  attempt: SimulationAttempt;
  questions: {
    id: number;
    text: string;
    options: string[];
    correctAnswer: number;
    correctAnswerText: string;
    explanation: string;
    section: string;
  }[];
}

export default function Results() {
  const [, setLocation] = useLocation();
  const [result, setResult] = useState<ExamResult | null>(null);
  const [showReview, setShowReview] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("lastExamResult");
    if (!stored) {
      setLocation("/");
      return;
    }
    setResult(JSON.parse(stored));
  }, [setLocation]);

  if (!result) return null;

  const { attempt, questions } = result;
  const passed = attempt.percentage >= 50;

  const weakSections = Object.entries(attempt.sectionPerformance)
    .filter(([, perf]) => perf.total > 0 && perf.percentage < 70)
    .map(([name]) => name);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m} دقيقة و ${s} ثانية`;
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div
          className={`rounded-lg p-8 text-center ${
            passed
              ? "bg-chart-2/10 border border-chart-2/20"
              : "bg-destructive/10 border border-destructive/20"
          }`}
        >
          <div
            className={`inline-flex h-16 w-16 items-center justify-center rounded-full mb-4 ${
              passed ? "bg-chart-2/20 text-chart-2" : "bg-destructive/20 text-destructive"
            }`}
          >
            {passed ? (
              <CheckCircle2 className="h-8 w-8" />
            ) : (
              <XCircle className="h-8 w-8" />
            )}
          </div>
          <h1 className="text-2xl font-bold mb-2" data-testid="text-result-heading">
            {passed ? "أحسنت! نتيجة جيدة" : "تحتاج لمزيد من المراجعة"}
          </h1>
          <div
            className={`text-5xl font-bold my-4 ${passed ? "text-chart-2" : "text-destructive"}`}
            data-testid="text-score-percentage"
          >
            {attempt.percentage}٪
          </div>
          <p className="text-muted-foreground text-sm">
            {attempt.score} من {attempt.questionCount} - الوقت المستغرق: {formatTime(attempt.timeSpent)}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <CheckCircle2 className="h-4 w-4 text-chart-2" />
                <span className="text-sm text-muted-foreground">صحيحة</span>
              </div>
              <div className="text-2xl font-bold text-chart-2" data-testid="text-correct-count">
                {attempt.correctCount}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <XCircle className="h-4 w-4 text-destructive" />
                <span className="text-sm text-muted-foreground">خاطئة</span>
              </div>
              <div className="text-2xl font-bold text-destructive" data-testid="text-wrong-count">
                {attempt.wrongCount}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <MinusCircle className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">بدون إجابة</span>
              </div>
              <div className="text-2xl font-bold" data-testid="text-unanswered-count">
                {attempt.unansweredCount}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              الأداء حسب القسم
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(attempt.sectionPerformance)
              .filter(([, perf]) => perf.total > 0)
              .map(([section, perf]) => (
                <div key={section} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium truncate">{section}</span>
                    <span className="shrink-0">
                      {perf.correct}/{perf.total} ({perf.percentage}٪)
                    </span>
                  </div>
                  <Progress
                    value={perf.percentage}
                    className={`h-2 ${
                      perf.percentage >= 70 ? "[&>div]:bg-chart-2" : perf.percentage >= 50 ? "[&>div]:bg-chart-3" : "[&>div]:bg-destructive"
                    }`}
                    data-testid={`progress-section-${section}`}
                  />
                </div>
              ))}
          </CardContent>
        </Card>

        {weakSections.length > 0 && (
          <Card className="border-chart-3/30 bg-chart-3/5">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2 text-chart-3">
                <AlertTriangle className="h-4 w-4" />
                توصيات لتحسين الأداء
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                بناءً على نتائجك، ننصحك بمراجعة الأقسام التالية:
              </p>
              {weakSections.map((section) => (
                <div
                  key={section}
                  className="flex items-center justify-between gap-3 p-3 rounded-md bg-background border"
                >
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-chart-3" />
                    <span className="text-sm font-medium">{section}</span>
                  </div>
                  <Link href={`/exam-setup`}>
                    <Button variant="outline" size="sm" data-testid={`button-review-${section}`}>
                      تدرّب على هذا القسم
                    </Button>
                  </Link>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <div>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => setShowReview(!showReview)}
            data-testid="button-toggle-review"
          >
            {showReview ? (
              <>
                <ChevronUp className="h-4 w-4 ml-2" />
                إخفاء مراجعة الأسئلة
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4 ml-2" />
                مراجعة الأسئلة والإجابات
              </>
            )}
          </Button>

          {showReview && (
            <div className="space-y-4 mt-4">
              {questions.map((q, i) => {
                const userAnswer = attempt.answers[q.id];
                const isCorrect =
                  userAnswer !== null &&
                  userAnswer !== undefined &&
                  q.options[userAnswer] === q.correctAnswerText;
                const isUnanswered = userAnswer === null || userAnswer === undefined;

                return (
                  <Card
                    key={q.id}
                    className={`${
                      isCorrect
                        ? "border-chart-2/30"
                        : isUnanswered
                        ? "border-muted"
                        : "border-destructive/30"
                    }`}
                  >
                    <CardContent className="p-5 space-y-3">
                      <div className="flex items-start gap-2">
                        {isCorrect ? (
                          <CheckCircle2 className="h-5 w-5 text-chart-2 mt-0.5 shrink-0" />
                        ) : isUnanswered ? (
                          <MinusCircle className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
                        ) : (
                          <XCircle className="h-5 w-5 text-destructive mt-0.5 shrink-0" />
                        )}
                        <p className="text-sm font-medium leading-relaxed">
                          <span className="text-primary font-bold">س{i + 1}.</span> {q.text}
                        </p>
                      </div>

                      <div className="space-y-1.5 mr-7">
                        {q.options.map((option, oi) => {
                          const isUserAnswer = userAnswer === oi;
                          const isCorrectOption = option === q.correctAnswerText;
                          return (
                            <div
                              key={oi}
                              className={`text-sm p-2 rounded-md ${
                                isCorrectOption
                                  ? "bg-chart-2/10 text-chart-2 font-medium"
                                  : isUserAnswer && !isCorrectOption
                                  ? "bg-destructive/10 text-destructive"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {["أ", "ب", "ج", "د"][oi]}. {option}
                              {isCorrectOption && " ✓"}
                              {isUserAnswer && !isCorrectOption && " ✗"}
                            </div>
                          );
                        })}
                      </div>

                      <Separator />
                      <p className="text-xs text-muted-foreground mr-7 leading-relaxed">
                        <span className="font-medium">الشرح:</span> {q.explanation}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 pb-8 flex-wrap">
          <Link href="/exam-setup">
            <Button data-testid="button-retry">
              <RotateCcw className="h-4 w-4 ml-2" />
              اختبار جديد
            </Button>
          </Link>
          <Link href="/analytics">
            <Button variant="outline" data-testid="button-go-analytics">
              <BarChart3 className="h-4 w-4 ml-2" />
              تحليل الأداء
            </Button>
          </Link>
          <Link href="/">
            <Button variant="outline" data-testid="button-go-home">
              <Home className="h-4 w-4 ml-2" />
              الرئيسية
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
