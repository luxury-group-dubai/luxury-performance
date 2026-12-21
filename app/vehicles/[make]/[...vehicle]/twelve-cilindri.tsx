import theme from '@/app/brands/theme.module.css';
import { TwelveCilindriEditorial } from './twelve-cilindri-editorial';
import { FaqSection } from '@/components/partners/partner-faq';
import { newsArticles } from '@/lib/news';
import { RelatedArticles } from '../related-articles';

const articles = [
  'novitec-ferrari-12cilindri',
  'novitec-ferrari-12cilindri-spider',
  'capristo-ferrari-12cilindri-exhaust',
].flatMap(slug => newsArticles.filter(article => article.slug === slug));

const questions = [
  {
    question: 'Do the Coupé and Spider share the same parts?',
    answer: 'Many parts fit both versions, including the NOVITEC sport springs. The NOVITEC rear spoiler is listed for the Coupé only. Select Coupé or Spider in the version filter to see the parts listed for your car.',
  },
  {
    question: 'Can I keep the original Ferrari exhaust tips?',
    answer: 'Yes. NOVITEC lists F1 012 70 for the original Ferrari tips. If you want NOVITEC tips, look for the F1 012 11 system instead.',
  },
  {
    question: 'Which front spoiler fits my 12Cilindri?',
    answer: 'Check whether your car has a front camera. NOVITEC makes different versions of the front spoiler, and the F6 012 31 lip is for cars without a camera. Send us a photo of the front bumper if you’re unsure.',
  },
  {
    question: 'What should I check before ordering wheels and springs together?',
    answer: 'Share your current wheel and tyre sizes, any spacers you use and the ride height you want. We can check the combination and discuss clearance, especially if you’re adding a carbon front lip.',
  },
  {
    question: 'Can you arrange installation in Dubai?',
    answer: 'Yes. Send our Al Quoz team your model year, body style and the part numbers you’re considering. We’ll check what hardware or finishing is needed and confirm availability and fitting options.',
  },
];

export function TwelveCilindriSupport() {
  return <div className={theme.panels}>
    <RelatedArticles articles={articles} makeName="Ferrari" />
    <TwelveCilindriEditorial />
    <FaqSection entries={questions} group="12cilindri-faq" headingId="brand-faq" enquirySubject="Ferrari 12Cilindri" quoteHref="#parts" />
  </div>;
}
