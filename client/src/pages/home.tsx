import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ClipboardCheck, BookOpen, BarChart3, Trophy, ChevronLeft, GraduationCap } from "lucide-react";

function useUserName() {
  return localStorage.getItem("examUserName") || "";
}

export default function Home() {
  const userName = useUserName();

  const { data: sections, isLoading: sectionsLoading } = useQuery<{ name: string; count: number }[]>({
    queryKey: ["/api/sections"],
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats", userName],
    queryFn: () => fetch(`/api/stats?userName=${encodeURIComponent(userName)}`).then(r => r.json()),
    enabled: !!userName,
  });

  const totalQuestions = sections?.reduce((sum, s) => sum + s.count, 0) || 0;

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-5xl mx-auto p-6 space-y-8">
        <div className="relative overflow-visible rounded-lg bg-primary p-8 text-primary-foreground">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <GraduationCap className="h-8 w-8" />
              <h1 className="text-2xl font-bold" data-testid="text-main-heading">اختبار محاكاة الرخصة المهنية</h1>
            </div>
            <p className="text-primary-foreground/80 max-w-lg text-sm leading-relaxed mb-6" data-testid="text-description">
              تدرّب على اختبار الرخصة المهنية من خلال محاكاة واقعية للاختبار الحقيقي.
              اختر نوع الاختبار وابدأ التدريب الآن.
            </p>
            <Link href="/exam-setup">
              <Button variant="secondary" size="lg" data-testid="button-start-exam">
                ابدأ اختبار المحاكاة
                <ChevronLeft className="h-4 w-4 mr-2" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">إجمالي الأسئلة</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {sectionsLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold" data-testid="text-total-questions">{totalQuestions}</div>
              )}
              <p className="text-xs text-muted-foreground mt-1">سؤال من ٤ أقسام</p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">محاولاتك</CardTitle>
              <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading && userName ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold" data-testid="text-total-attempts">
                  {(stats as any)?.totalAttempts || 0}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">اختبار محاكاة</p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">متوسط درجاتك</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading && userName ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold" data-testid="text-average-score">
                  {(stats as any)?.averageScore || 0}٪
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">من جميع المحاولات</p>
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="text-lg font-bold mb-4">أقسام بنك الأسئلة</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sectionsLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-5 w-48 mb-2" />
                    <Skeleton className="h-4 w-24" />
                  </CardContent>
                </Card>
              ))
            ) : (
              sections?.map((section) => (
                <Card key={section.name} className="hover-elevate">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h3 className="font-medium text-sm" data-testid={`text-section-${section.name}`}>{section.name}</h3>
                      <Badge variant="secondary">{section.count} سؤال</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link href="/analytics">
            <Card className="hover-elevate cursor-pointer">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-chart-2/10 text-chart-2">
                  <BarChart3 className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-medium" data-testid="link-analytics-card">تحليل نقاط القوة والضعف</h3>
                  <p className="text-sm text-muted-foreground">اكتشف أقوى وأضعف الأقسام لديك</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link href="/leaderboard">
            <Card className="hover-elevate cursor-pointer">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-chart-3/10 text-chart-3">
                  <Trophy className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-medium" data-testid="link-leaderboard-card">لوحة التميز</h3>
                  <p className="text-sm text-muted-foreground">شاهد أفضل النتائج بين المعلمين</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}
