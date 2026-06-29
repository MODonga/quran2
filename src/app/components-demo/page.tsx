import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { AyahCard } from "@/components/quran/AyahCard";

export default function ComponentsDemo() {
    return (
        <main className="min-h-screen bg-bg p-8 md:p-12 space-y-12" dir="rtl">
            <div className="space-y-2">
                <h1 className="text-ui-title text-primary text-4xl">مكتبة العناصر (Components)</h1>
                <p className="text-muted font-ui text-lg">استعراض عناصر الواجهة الأساسية</p>
            </div>

            {/* Buttons */}
            <section className="space-y-6">
                <h2 className="text-2xl font-bold font-ui text-foreground">1. الأزرار (Buttons)</h2>
                <div className="flex flex-wrap gap-4 items-center">
                    <Button variant="primary">أساسي (Primary)</Button>
                    <Button variant="secondary">ثانوي (Secondary)</Button>
                    <Button variant="outline">إطار (Outline)</Button>
                    <Button variant="ghost">شفاف (Ghost)</Button>
                    <Button variant="danger">خطر (Danger)</Button>
                </div>
                <div className="flex flex-wrap gap-4 items-center">
                    <Button size="sm">صغير</Button>
                    <Button size="md">متوسط</Button>
                    <Button size="lg">كبير</Button>
                </div>
            </section>

            {/* Inputs */}
            <section className="space-y-6">
                <h2 className="text-2xl font-bold font-ui text-foreground">2. حقول الإدخال (Inputs)</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
                    <Input placeholder="البريد الإلكتروني" />
                    <Input placeholder="كلمة المرور" type="password" error="كلمة المرور غير صحيحة" />
                </div>
            </section>

            {/* Badges */}
            <section className="space-y-6">
                <h2 className="text-2xl font-bold font-ui text-foreground">3. الشارات (Badges)</h2>
                <div className="flex gap-4">
                    <Badge variant="primary">أساسي</Badge>
                    <Badge variant="success">مكتمل</Badge>
                    <Badge variant="warning">مراجعة</Badge>
                    <Badge variant="error">خطأ</Badge>
                    <Badge variant="default">افتراضي</Badge>
                </div>
            </section>

            {/* Cards */}
            <section className="space-y-6">
                <h2 className="text-2xl font-bold font-ui text-foreground">4. البطاقات (Cards)</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                        <h3 className="font-bold text-lg mb-2">بطاقة عادية</h3>
                        <p className="text-muted">هذا نص تجريبي داخل بطاقة تحتوي على ظل خفيف وحدود ناعمة.</p>
                    </Card>
                    <AyahCard
                        surahName="سورة الفاتحة"
                        ayahNumber={1}
                        text="بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ"
                        highlighted
                    />
                    <AyahCard
                        surahName="سورة الإخلاص"
                        ayahNumber={1}
                        text="قُلْ هُوَ اللَّهُ أَحَدٌ"
                        textSize="2xl"
                    />
                </div>
            </section>
        </main>
    );
}
