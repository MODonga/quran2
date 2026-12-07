import { Metadata } from 'next';
import Link from 'next/link';

import HomeActions from '@/components/home/HomeActions';
import Reveal from '@/components/ui/Reveal';

export const metadata: Metadata = {
  title: 'منصة حفظ القرآن | الصفحة الرئيسية',
  description: 'ابدأ رحلتك في حفظ وفهم كتاب الله عز وجل مع تقنيات التعليم الحديثة.',
};

const ArrowIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m0 0l6-6m-6 6l6 6" />
  </svg>
);

const FEATURES = [
  {
    step: '01',
    title: 'مراجعة متباعدة',
    body: 'الجلسة تعطيك آية واحدة في وقتها، وتحسب متى تعود إليها حتى لا تنسى ما حفظت.',
  },
  {
    step: '02',
    title: 'اختبار يثبّت',
    body: 'بعد كل آية اختبار قصير من نوع واحد: اختيار، ترتيب أو إكمال. النتيجة تُحفظ على الآية نفسها.',
  },
  {
    step: '03',
    title: 'إحصاء واضح',
    body: 'عدد الآيات المثبتة، دقة الإجابات، والآيات التي تعثرت فيها، كلها في صفحة واحدة.',
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-paper">
      {/* Marketing nav: 64px, transparent until it sticks, one pill on the right. */}
      <header className="nav-glass">
        <div className="shell flex h-16 items-center justify-between gap-4">
          <Link href="/" className="font-display text-[20px] font-bold leading-none text-ink no-underline">
            منصة حفظ القرآن
          </Link>
          <nav className="hidden items-center gap-6 md:flex" aria-label="التنقل">
            <a href="#how" className="font-ui text-sm font-medium text-ink-2 no-underline hover:text-ink">
              كيف يعمل
            </a>
            <a href="#why" className="font-ui text-sm font-medium text-ink-2 no-underline hover:text-ink">
              لماذا يثبت
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="btn btn-ghost no-underline">
              دخول
            </Link>
            <Link href="/register" className="btn btn-primary is-nav no-underline">
              ابدأ الآن
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="paper-texture">
        <div className="shell grid items-center gap-12 pb-16 pt-14 md:grid-cols-[1.05fr_0.95fr] md:gap-16 md:pb-24 md:pt-20">
          <div className="max-w-[34rem]">
            <span className="chip chip-gold mb-6 animate-reveal-up font-ui">حفظ · مراجعة · إتقان</span>
            <h1 className="display-xl mb-6 animate-reveal-up [animation-delay:60ms]">
              احفظ آية آية،
              <br />
              وراجع في وقتها.
            </h1>
            <p className="body-lg mb-8 max-w-[46ch] animate-reveal-up text-ink-2 [animation-delay:120ms]">
              منصة واحدة للجلسة اليومية، الاختبار القصير بعد كل آية، وصفحة إحصاء تُريك ما ثبت وما يحتاج مراجعة.
            </p>
            <div className="animate-reveal-up [animation-delay:180ms]">
              <HomeActions />
            </div>
          </div>

          {/* Framed mockup: cream chrome bar, three dots, hairline frame. */}
          <div className="animate-reveal-up [animation-delay:240ms]">
            <div className="overflow-hidden rounded-[20px] border border-hairline bg-surface shadow-lg">
              <div className="flex h-8 items-center gap-2 border-b border-hairline bg-paper-soft px-4">
                <span className="h-2 w-2 rounded-full bg-[#C4736B]/70" />
                <span className="h-2 w-2 rounded-full bg-[#D9B36A]/70" />
                <span className="h-2 w-2 rounded-full bg-[#A8B58B]/70" />
                <span className="ms-auto font-mono text-[10px] tracking-[0.14em] text-ink-3">QURAN2</span>
              </div>
              <div className="p-6 md:p-8">
                <div className="mb-5 flex items-center justify-between">
                  <span className="chip chip-pine">سورة القمر · 17</span>
                  <span className="font-mono text-[11px] tracking-[0.14em] text-ink-3">SESSION 01</span>
                </div>
                <p className="quran-text text-[26px] leading-[2] md:text-[30px]">
                  وَلَقَدْ يَسَّرْنَا الْقُرْآنَ لِلذِّكْرِ فَهَلْ مِن مُّدَّكِرٍ
                </p>
                <div className="mt-6 border-t border-hairline pt-5">
                  <div className="mb-2 flex items-center justify-between font-ui text-[13px] text-ink-2">
                    <span>تقدّم الجلسة</span>
                    <span className="tnum font-mono text-[12px]">3 / 12</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-pine-tint">
                    <div className="h-full w-1/4 rounded-full bg-pine" />
                  </div>
                </div>
                <div className="mt-5 flex items-center gap-3">
                  <span className="btn btn-primary is-nav px-5 text-[14px]">أكمل الآية</span>
                  <span className="btn btn-ghost text-[13px]">تخطَّ الآن</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works: three hairline cards. */}
      <section id="how" className="border-t border-hairline bg-paper-soft/60">
        <div className="shell py-14 md:py-24">
          <Reveal>
            <p className="eyebrow mb-3">الطريقة</p>
            <h2 className="h1 mb-3 max-w-[24ch]">ثلاث خطوات، جلسة واحدة كل يوم.</h2>
            <p className="body-lg mb-10 max-w-[52ch] text-ink-2">
              لا تحتاج أن تختار ماذا تراجع. الجلسة تختار الآية، والاختبار يثبّتها، والصفحة تخبرك بما بقي.
            </p>
          </Reveal>
          <div className="grid gap-4 md:grid-cols-3 md:gap-6">
            {FEATURES.map((feature, index) => (
              <Reveal key={feature.step} delay={index * 60}>
                <article className="card card-hover h-full">
                  <span className="mb-4 block font-mono text-[11px] tracking-[0.14em] text-gold">{feature.step}</span>
                  <h3 className="mb-2 font-display text-[22px] font-bold text-ink">{feature.title}</h3>
                  <p className="body-sm text-ink-2">{feature.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Dark chapter break: one per page. */}
      <section id="why" className="dark-section">
        <div className="shell grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="eyebrow mb-4 text-sage">لماذا يثبت</p>
            <h2 className="display mb-5 text-ink-text">التكرار المتباعد يضع الآية في يومها، لا في قائمة.</h2>
            <p className="body-lg text-ink-text-2">
              كل إجابة صحيحة تُبعد موعد المراجعة، وكل تعثّر يقرّبه. لهذا تعود إلى ما نسيت قبل أن تنساه، ولا تعيد ما ثبت.
            </p>
          </div>
          <div className="rounded-[24px] border border-ink-hairline bg-ink-surface p-6 md:p-8">
            <p className="quran-text mb-5 text-[26px] leading-[2] text-ink-text md:text-[30px]">
              إِنَّا نَحْنُ نَزَّلْنَا الذِّكْرَ وَإِنَّا لَهُ لَحَافِظُونَ
            </p>
            <div className="flex items-center justify-between border-t border-ink-hairline pt-4">
              <span className="font-ui text-[13px] text-ink-text-2">سورة الحجر · 9</span>
              <span className="chip chip-sage">محفوظ</span>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-hairline">
        <div className="shell flex flex-col items-start justify-between gap-4 py-10 md:flex-row md:items-center">
          <span className="font-display text-[18px] font-bold text-ink">منصة حفظ القرآن</span>
          <p className="caption">
            جلسة يومية، اختبار بعد كل آية، وإحصاء يوضح ما ثبت.
          </p>
          <Link href="/register" className="btn btn-ghost gap-2 no-underline">
            ابدأ الآن
            <ArrowIcon />
          </Link>
        </div>
      </footer>
    </div>
  );
}
