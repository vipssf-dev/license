import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Clock, ChevronRight, ChevronLeft, Flag, AlertTriangle } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface ExamQuestion {
  id: number;
  text: string;
  options: string[];
  section: string;
}

interface ShuffledQuestion extends ExamQuestion {
  shuffledOptions: string[];
  shuffleMap: number[];
}

export default function Exam() {
  const [, setLocation] = useLocation();
  const [questions, setQuestions] = useState<ShuffledQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [examStartTime] = useState(Date.now());
  const configRef = useRef<any>(null);

  useEffect(() => {
    const configStr = localStorage.getItem("examConfig");
    if (!configStr) {
      setLocation("/exam-setup");
      return;
    }

    const config = JSON.parse(configStr);
    configRef.current = config;

    if (config.timeLimitMinutes > 0) {
      setTimerEnabled(true);
      setTimeLeft(config.timeLimitMinutes * 60);
    }

    fetch(`/api/questions?sections=${config.sections.join(",")}&count=${config.questionCount}`)
      .then((r) => r.json())
      .then((data: ExamQuestion[]) => {
        const shuffled = data.map((q) => {
          const indices = q.options.map((_, i) => i);
          for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
          }
          return {
            ...q,
            shuffledOptions: indices.map((i) => q.options[i]),
            shuffleMap: indices,
          };
        });
        setQuestions(shuffled);
        setLoading(false);
      })
      .catch(() => {
        setLocation("/exam-setup");
      });
  }, [setLocation]);

  useEffect(() => {
    if (!timerEnabled || timeLeft <= 0 || loading) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timerEnabled, loading, timeLeft]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const selectAnswer = (questionId: number, displayIndex: number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId.toString()]: prev[questionId.toString()] === displayIndex ? null : displayIndex,
    }));
  };

  const handleSubmit = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);

    const config = configRef.current;
    const timeSpent = Math.floor((Date.now() - examStartTime) / 1000);

    try {
      const originalAnswers: Record<string, number | null> = {};
      for (const q of questions) {
        const displayIdx = answers[q.id.toString()];
        if (displayIdx !== null && displayIdx !== undefined) {
          originalAnswers[q.id.toString()] = q.shuffleMap[displayIdx];
        } else {
          originalAnswers[q.id.toString()] = null;
        }
      }

      const res = await apiRequest("POST", "/api/submit-exam", {
        userName: config.userName,
        questionIds: questions.map((q) => q.id),
        answers: originalAnswers,
        timeSpent,
        timeLimitSeconds: config.timeLimitMinutes * 60,
        sections: config.sections,
      });

      const data = await res.json();
      localStorage.setItem("lastExamResult", JSON.stringify(data));
      localStorage.removeItem("examConfig");
      queryClient.invalidateQueries({ predicate: (query) => {
        const key = query.queryKey[0] as string;
        return key === "/api/stats" || key === "/api/attempts" || key === "/api/leaderboard";
      }});
      setLocation("/results");
    } catch (e) {
      setSubmitting(false);
    }
  }, [answers, questions, examStartTime, submitting, setLocation]);

  const answeredCount = Object.values(answers).filter((v) => v !== null && v !== undefined).length;
  const unansweredCount = questions.length - answeredCount;
  const progressPercent = questions.length > 0 ? (answeredCount / questions.length) * 100 : 0;
  const currentQuestion = questions[currentIndex];
  const timerWarning = timerEnabled && timeLeft < 60;
  const timerDanger = timerEnabled && timeLeft < 30;

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
          <p className="text-muted-foreground">جاري تحميل الأسئلة...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto">
      <div className="sticky top-0 z-50 bg-background border-b px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Badge variant="secondary" data-testid="text-question-counter">
              {currentIndex + 1} / {questions.length}
            </Badge>
            <span className="text-sm text-muted-foreground">
              أُجيب: {answeredCount} | متبقي: {unansweredCount}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {timerEnabled && (
              <div
                className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-sm font-mono font-bold ${
                  timerDanger
                    ? "bg-destructive/10 text-destructive"
                    : timerWarning
                    ? "bg-chart-3/10 text-chart-3"
                    : "bg-muted text-foreground"
                }`}
                data-testid="text-timer"
              >
                <Clock className="h-4 w-4" />
                {formatTime(timeLeft)}
              </div>
            )}
            <Button
              variant="destructive"
              size="sm"
              onClick={() => setShowSubmitDialog(true)}
              data-testid="button-submit-exam"
            >
              <Flag className="h-4 w-4 ml-1" />
              تسليم الاختبار
            </Button>
          </div>
        </div>
        <div className="max-w-4xl mx-auto mt-2">
          <Progress value={progressPercent} className="h-1.5" data-testid="progress-exam" />
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        {currentQuestion && (
          <div className="space-y-6">
            <div className="flex items-start gap-2">
              <Badge variant="outline" className="shrink-0 mt-0.5">
                {currentQuestion.section}
              </Badge>
            </div>

            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-medium leading-relaxed mb-6" data-testid="text-question">
                  <span className="text-primary font-bold ml-2">س{currentIndex + 1}.</span>
                  {currentQuestion.text}
                </h2>

                <div className="space-y-3">
                  {currentQuestion.shuffledOptions.map((option, i) => {
                    const isSelected = answers[currentQuestion.id.toString()] === i;
                    return (
                      <button
                        key={i}
                        onClick={() => selectAnswer(currentQuestion.id, i)}
                        className={`w-full text-right p-4 rounded-md border-2 transition-colors ${
                          isSelected
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-muted-foreground/30"
                        }`}
                        data-testid={`button-option-${i}`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${
                              isSelected
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-muted-foreground/30 text-muted-foreground"
                            }`}
                          >
                            {["أ", "ب", "ج", "د"][i]}
                          </div>
                          <span className={`text-sm ${isSelected ? "font-medium" : ""}`}>{option}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <div className="flex items-center justify-between gap-4">
              <Button
                variant="outline"
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                data-testid="button-prev"
              >
                <ChevronRight className="h-4 w-4 ml-1" />
                السابق
              </Button>

              <div className="flex gap-1.5 flex-wrap justify-center">
                {questions.map((q, i) => {
                  const isAnswered = answers[q.id.toString()] !== null && answers[q.id.toString()] !== undefined;
                  return (
                    <button
                      key={i}
                      onClick={() => setCurrentIndex(i)}
                      className={`h-7 w-7 rounded-md text-xs font-medium transition-colors ${
                        i === currentIndex
                          ? "bg-primary text-primary-foreground"
                          : isAnswered
                          ? "bg-chart-2/20 text-chart-2 border border-chart-2/30"
                          : "bg-muted text-muted-foreground"
                      }`}
                      data-testid={`button-question-nav-${i}`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>

              <Button
                variant="outline"
                onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                disabled={currentIndex === questions.length - 1}
                data-testid="button-next"
              >
                التالي
                <ChevronLeft className="h-4 w-4 mr-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

      <AlertDialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>تسليم الاختبار</AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              {unansweredCount > 0 && (
                <div className="flex items-center gap-2 text-chart-3">
                  <AlertTriangle className="h-4 w-4" />
                  <span>لديك {unansweredCount} سؤال لم تُجب عليه</span>
                </div>
              )}
              <span className="block">هل أنت متأكد من تسليم الاختبار؟</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-submit">العودة للاختبار</AlertDialogCancel>
            <AlertDialogAction onClick={handleSubmit} disabled={submitting} data-testid="button-confirm-submit">
              {submitting ? "جاري التسليم..." : "تسليم الاختبار"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
