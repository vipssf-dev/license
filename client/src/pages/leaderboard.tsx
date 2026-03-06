import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, Medal, Award, Users } from "lucide-react";

interface LeaderboardEntry {
  userName: string;
  bestScore: number;
  attempts: number;
  averageScore: number;
}

export default function Leaderboard() {
  const { data: leaderboard, isLoading } = useQuery<LeaderboardEntry[]>({
    queryKey: ["/api/leaderboard"],
  });

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy className="h-5 w-5 text-yellow-500" />;
    if (index === 1) return <Medal className="h-5 w-5 text-gray-400" />;
    if (index === 2) return <Award className="h-5 w-5 text-amber-700" />;
    return null;
  };

  const getRankBg = (index: number) => {
    if (index === 0) return "bg-yellow-500/5 border-yellow-500/20";
    if (index === 1) return "bg-gray-400/5 border-gray-400/20";
    if (index === 2) return "bg-amber-700/5 border-amber-700/20";
    return "";
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-3xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3" data-testid="text-leaderboard-heading">
            <Trophy className="h-6 w-6 text-chart-3" />
            لوحة التميز
          </h1>
          <p className="text-muted-foreground text-sm mt-1">أفضل النتائج بين المعلمين</p>
        </div>

        {isLoading && (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-32 mb-2" />
                      <Skeleton className="h-3 w-48" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {leaderboard && leaderboard.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-lg font-medium mb-2">لا توجد نتائج بعد</h2>
              <p className="text-sm text-muted-foreground">
                كن أول من يكمل اختبار المحاكاة ويظهر في لوحة التميز!
              </p>
            </CardContent>
          </Card>
        )}

        {leaderboard && leaderboard.length > 0 && (
          <div className="space-y-3">
            {leaderboard.map((entry, i) => (
              <Card
                key={entry.userName}
                className={`hover-elevate ${getRankBg(i)}`}
                data-testid={`card-leaderboard-${i}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-bold">
                      {getRankIcon(i) || <span>{i + 1}</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-medium text-sm" data-testid={`text-user-${i}`}>
                          {entry.userName}
                        </h3>
                        {i < 3 && (
                          <Badge variant="secondary" className="text-xs">
                            المركز {["الأول", "الثاني", "الثالث"][i]}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground flex-wrap">
                        <span>أعلى درجة: <strong className="text-foreground">{entry.bestScore}٪</strong></span>
                        <span>المحاولات: <strong className="text-foreground">{entry.attempts}</strong></span>
                        <span>المتوسط: <strong className="text-foreground">{entry.averageScore}٪</strong></span>
                      </div>
                    </div>
                    <div
                      className={`text-2xl font-bold shrink-0 ${
                        entry.bestScore >= 70
                          ? "text-chart-2"
                          : entry.bestScore >= 50
                          ? "text-chart-3"
                          : "text-destructive"
                      }`}
                    >
                      {entry.bestScore}٪
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
