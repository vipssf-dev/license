import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Award,
  Target,
  Clock,
  Search,
} from "lucide-react";
import type { SimulationAttempt } from "@shared/schema";

interface UserStats {
  totalAttempts: number;
  averageScore: number;
  bestScore: number;
  lastFiveAttempts: SimulationAttempt[];
  sectionAverages: Record<string, number>;
  strongSections: string[];
  weakSections: string[];
}

export default function Analytics() {
  const [userName, setUserName] = useState(() => localStorage.getItem("examUserName") || "");
  const [searchName, setSearchName] = useState(userName);

  const { data: stats, isLoading } = useQuery<UserStats>({
    queryKey: ["/api/stats", searchName],
    queryFn: () => fetch(`/api/stats?userName=${encodeURIComponent(searchName)}`).then(r => r.json()),
    enabled: !!searchName,
  });

  const handleSearch = () => {
    setSearchName(userName);
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-analytics-heading">تحليل نقاط القوة والضعف</h1>
          <p className="text-muted-foreground text-sm mt-1">راجع أداءك واكتشف أين تحتاج إلى تحسين</p>
        </div>

        <Card>
          <CardContent className="p-4">
            <div className="flex gap-3">
              <Input
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="أدخل اسمك لعرض التحليل"
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                data-testid="input-analytics-username"
              />
              <Button onClick={handleSearch} data-testid="button-search-analytics">
                <Search className="h-4 w-4 ml-1" />
                بحث
              </Button>
            </div>
          </CardContent>
        </Card>

        {isLoading && searchName && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-4 w-24 mb-2" />
                    <Skeleton className="h-8 w-16" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {stats && stats.totalAttempts === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-lg font-medium mb-2">لا توجد بيانات بعد</h2>
              <p className="text-sm text-muted-foreground">
                أكمل اختبار محاكاة واحداً على الأقل لعرض تحليل أدائك
              </p>
            </CardContent>
          </Card>
        )}

        {stats && stats.totalAttempts > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="hover-elevate">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">متوسط الأداء</span>
                  </div>
                  <div className="text-3xl font-bold" data-testid="text-avg-score">{stats.averageScore}٪</div>
                </CardContent>
              </Card>
              <Card className="hover-elevate">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Award className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">أعلى درجة</span>
                  </div>
                  <div className="text-3xl font-bold text-chart-2" data-testid="text-best-score">{stats.bestScore}٪</div>
                </CardContent>
              </Card>
              <Card className="hover-elevate">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">عدد المحاولات</span>
                  </div>
                  <div className="text-3xl font-bold" data-testid="text-attempts-count">{stats.totalAttempts}</div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-chart-2" />
                    أقوى الأقسام
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {stats.strongSections.length === 0 ? (
                    <p className="text-sm text-muted-foreground">لا توجد أقسام قوية بعد</p>
                  ) : (
                    <div className="space-y-3">
                      {stats.strongSections.map((section) => (
                        <div key={section} className="flex items-center justify-between gap-2">
                          <span className="text-sm truncate">{section}</span>
                          <Badge variant="secondary" className="shrink-0">
                            {stats.sectionAverages[section]}٪
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <TrendingDown className="h-4 w-4 text-destructive" />
                    أقسام تحتاج مراجعة
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {stats.weakSections.length === 0 ? (
                    <p className="text-sm text-muted-foreground">أداؤك ممتاز في جميع الأقسام!</p>
                  ) : (
                    <div className="space-y-3">
                      {stats.weakSections.map((section) => (
                        <div key={section} className="flex items-center justify-between gap-2">
                          <span className="text-sm truncate">{section}</span>
                          <Badge variant="destructive" className="shrink-0">
                            {stats.sectionAverages[section]}٪
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">الأداء حسب القسم</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(stats.sectionAverages).map(([section, avg]) => (
                  <div key={section} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium truncate">{section}</span>
                      <span className="shrink-0 font-bold">{avg}٪</span>
                    </div>
                    <Progress
                      value={avg}
                      className={`h-2.5 ${
                        avg >= 70
                          ? "[&>div]:bg-chart-2"
                          : avg >= 50
                          ? "[&>div]:bg-chart-3"
                          : "[&>div]:bg-destructive"
                      }`}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">آخر ٥ محاولات</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stats.lastFiveAttempts.map((attempt, i) => (
                    <div
                      key={attempt.id || i}
                      className="flex items-center justify-between gap-4 p-3 rounded-md bg-muted/50 flex-wrap"
                      data-testid={`card-attempt-${i}`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-sm font-bold ${
                            attempt.percentage >= 70
                              ? "bg-chart-2/10 text-chart-2"
                              : attempt.percentage >= 50
                              ? "bg-chart-3/10 text-chart-3"
                              : "bg-destructive/10 text-destructive"
                          }`}
                        >
                          {attempt.percentage}٪
                        </div>
                        <div>
                          <p className="text-sm font-medium">
                            {attempt.correctCount}/{attempt.questionCount} صحيحة
                          </p>
                          <p className="text-xs text-muted-foreground">{formatDate(attempt.createdAt)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {formatTime(attempt.timeSpent)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
