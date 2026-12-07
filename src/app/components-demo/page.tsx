import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { AyahCard } from "@/components/quran/AyahCard";

/** Living style sheet: every primitive on one page, in the system's own values. */
export default function ComponentsDemo() {
    return (
        <main className="min-h-screen bg-paper" dir="rtl">
            <header className="nav-glass">
                <div className="shell flex h-16 items-center justify-between">
                    <span className="font-display text-[20px] font-bold text-ink">مكتبة العناصر</span>
                    <Link href="/" className="btn btn-ghost no-underline">الرئيسية</Link>
                </div>
            </header>

            <div className="shell space-y-14 py-12">
                <div>
                    <p className="eyebrow mb-3">STYLE SHEET</p>
                    <h1 className="display mb-3">ورق دافئ، لون واحد.</h1>
                    <p className="body-lg max-w-[52ch] text-ink-2">
                        كل عنصر هنا يستخدم توكنز النظام: الورق، الحبر، الصنوبر، الذهب، والحالات.
                    </p>
                </div>

                <section className="space-y-5">
                    <h2 className="h2">الأزرار</h2>
                    <div className="flex flex-wrap items-center gap-4">
                        <Button variant="primary">أساسي</Button>
                        <span className="btn-knob-wrap">
                            <Button variant="primary">
                                أساسي بمقبض
                                <span className="btn-knob" aria-hidden>
                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m0 0l6-6m-6 6l6 6" />
                                    </svg>
                                </span>
                            </Button>
                        </span>
                        <Button variant="secondary">ثانوي</Button>
                        <Button variant="ghost">شفاف</Button>
                        <Button variant="danger">حذف</Button>
                        <Button variant="primary" size="sm">صغير</Button>
                    </div>
                </section>

                <section className="space-y-5">
                    <h2 className="h2">الحقول</h2>
                    <div className="grid max-w-3xl grid-cols-1 gap-6 md:grid-cols-2">
                        <Input label="البريد الإلكتروني" placeholder="name@example.com" dir="ltr" className="text-start" />
                        <Input label="كلمة المرور" type="password" placeholder="••••••••" error="كلمة المرور غير صحيحة" />
                    </div>
                </section>

                <section className="space-y-5">
                    <h2 className="h2">الشارات</h2>
                    <div className="flex flex-wrap gap-3">
                        <Badge variant="primary">الحالة الحالية</Badge>
                        <Badge variant="success">مكتمل</Badge>
                        <Badge variant="warning">تسمية تحريرية</Badge>
                        <Badge variant="error">خطأ</Badge>
                        <Badge variant="default">عدّاد 12</Badge>
                    </div>
                </section>

                <section className="space-y-5">
                    <h2 className="h2">البطاقات</h2>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                        <Card interactive>
                            <p className="eyebrow-ar mb-2">بطاقة</p>
                            <h3 className="mb-2 font-display text-[22px] font-bold text-ink">حدّ رقيق، بلا ظل</h3>
                            <p className="body-sm text-ink-2">البنية من الخطوط، والظل للمتحرك فقط.</p>
                        </Card>
                        <AyahCard
                            surahName="سورة الفاتحة"
                            ayahNumber={1}
                            text="بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ"
                            highlighted
                        />
                        <AyahCard
                            surahName="سورة الإخلاص"
                            ayahNumber={1}
                            text="قُلْ هُوَ اللَّهُ أَحَدٌ"
                            textSize="2xl"
                        />
                    </div>
                </section>

                <section className="space-y-5">
                    <h2 className="h2">مقاطع داكنة</h2>
                    <div className="dark-section hero-card p-8 md:p-12">
                        <p className="eyebrow mb-4 text-sage">CHAPTER BREAK</p>
                        <p className="quran-text mb-4 text-[26px] leading-[2] text-ink-text md:text-[32px]">
                            وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا
                        </p>
                        <p className="body-sm text-ink-text-2">مقطع داكن واحد في الصفحة، لا كنمط للصفحة كلها.</p>
                    </div>
                </section>
            </div>
        </main>
    );
}
