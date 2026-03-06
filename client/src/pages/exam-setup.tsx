import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, BookOpen, Play, Timer } from "lucide-react";

const EXAM_PRESETS = [
  { label: "اختبار قصير", count: 10, time: 15, color: "bg-chart-2" },
  { label: "اختبار متوسط", count: 25, time: 30, color: "bg-chart-3" },
  { label: "اختبار كامل", count: 50, time: 60, color: "bg-chart-1" },
];

export default function ExamSetup() {
  const [, setLocation] = useLocation();
  const [userName, setUserName] = useState(() => localStorage.getItem("examUserName") || "");
  const [questionCount, setQuestionCount] = useState(10);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(15);
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [selectedSections, setSelectedSections] = useState<string[]>([]);
  const [selectedPreset, setSelectedPreset] = useState(0);

  const { data: sections, isLoading } = useQuery<{ name: string; count: number }[]>({
    queryKey: ["/api/sections"],
  });

  useEffect(() => {
    if (sections && selectedSections.length === 0) {
      setSelectedSections(sections.map((s) => s.name));
    }
  }, [sections, selectedSections.length]);

  const toggleSection = (section: string) => {
    setSelectedSections((prev) =>
      prev.includes(section) ? prev.filter((s) => s !== section) : [...prev, section]
    );
  };

  const selectPreset = (index: number) => {
    setSelectedPreset(index);
    setQuestionCount(EXAM_PRESETS[index].count);
    setTimeLimitMinutes(EXAM_PRESETS[index].time);
  };

  const maxAvailable = sections
    ?.filter((s) => selectedSections.includes(s.name))
    .reduce((sum, s) => sum + s.count, 0) || 0;

  const actualCount = Math.min(questionCount, maxAvailable);

  const startExam = () => {
    if (!userName.trim()) return;
    localStorage.setItem("examUserName", userName.trim());

    const examConfig = {
      questionCount: actualCount,
      sections: selectedSections,
      timeLimitMinutes: timerEnabled ? timeLimitMinutes : 0,
      userName: userName.trim(),
    };

    localStorage.setItem("examConfig", JSON.stringify(examConfig));
    setLocation("/exam");
  };

  const canStart = userName.trim() && selectedSections.length > 0 && actualCount > 0;

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-3xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-setup-heading">إعداد اختبار المحاكاة</h1>
          <p className="text-muted-foreground text-sm mt-1">اختر إعدادات الاختبار التي تناسبك</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">اسم المعلم</CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="أدخل اسمك الكامل"
              className="max-w-sm"
              data-testid="input-username"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              نوع الاختبار
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {EXAM_PRESETS.map((preset, i) => (
                <button
                  key={i}
                  onClick={() => selectPreset(i)}
                  className={`p-4 rounded-md border-2 text-right transition-colors ${
                    selectedPreset === i
                      ? "border-primary bg-primary/5"
                      : "border-border"
                  }`}
                  data-testid={`button-preset-${i}`}
                >
                  <div className="font-medium text-sm">{preset.label}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {preset.count} سؤال - {preset.time} دقيقة
                  </div>
                </button>
              ))}
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <Label className="text-sm">عدد الأسئلة المخصص</Label>
                <div className="flex items-center gap-3 mt-1">
                  <Input
                    type="number"
                    min={5}
                    max={maxAvailable}
                    value={questionCount}
                    onChange={(e) => setQuestionCount(parseInt(e.target.value) || 5)}
                    className="w-24"
                    data-testid="input-question-count"
                  />
                  <span className="text-sm text-muted-foreground">
                    (متاح: {maxAvailable} سؤال)
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">الأقسام المشمولة</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {sections?.map((section) => (
                  <label
                    key={section.name}
                    className="flex items-center gap-3 p-3 rounded-md border cursor-pointer hover:bg-muted/50 transition-colors"
                    data-testid={`checkbox-section-${section.name}`}
                  >
                    <Checkbox
                      checked={selectedSections.includes(section.name)}
                      onCheckedChange={() => toggleSection(section.name)}
                    />
                    <span className="flex-1 text-sm font-medium">{section.name}</span>
                    <Badge variant="secondary">{section.count}</Badge>
                  </label>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Timer className="h-4 w-4" />
              المؤقت الزمني
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer" data-testid="checkbox-timer">
                <Checkbox
                  checked={timerEnabled}
                  onCheckedChange={(checked) => setTimerEnabled(!!checked)}
                />
                <span className="text-sm font-medium">تفعيل المؤقت الزمني</span>
              </label>
              {timerEnabled && (
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <Input
                    type="number"
                    min={5}
                    max={120}
                    value={timeLimitMinutes}
                    onChange={(e) => setTimeLimitMinutes(parseInt(e.target.value) || 15)}
                    className="w-24"
                    data-testid="input-time-limit"
                  />
                  <span className="text-sm text-muted-foreground">دقيقة</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between gap-4 pb-8">
          <div className="text-sm text-muted-foreground">
            {actualCount} سؤال من {selectedSections.length} قسم
            {timerEnabled && ` - ${timeLimitMinutes} دقيقة`}
          </div>
          <Button
            size="lg"
            onClick={startExam}
            disabled={!canStart}
            data-testid="button-start-exam"
          >
            <Play className="h-4 w-4 ml-2" />
            بدء الاختبار
          </Button>
        </div>
      </div>
    </div>
  );
}
