import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { ActionArrow } from '@/components/action-arrow';
import type { ProductDetailsContent, ProductDetailsPanel } from '@/lib/shop/types';
import { ProductDetailsTabs, type DetailTab } from './product-details-tabs';
import styles from './product-details.module.css';

function PanelContent({ panel }: { panel: ProductDetailsPanel }) {
  return <>
    <div className={styles.richCopy} dangerouslySetInnerHTML={{ __html: panel.primaryHtml }} />
    {panel.secondaryHtml && <div className={styles.richCopy} dangerouslySetInnerHTML={{ __html: panel.secondaryHtml }} />}
  </>;
}

export function ProductDetails({ content }: { content: ProductDetailsContent }) {
  const panelTabs = [
    { key: 'fitment', label: 'Fitment', panel: content.fitment },
    { key: 'included', label: 'What’s included', panel: content.included },
  ];
  const tabs: [DetailTab, ...DetailTab[]] = [{
    key: 'description',
    label: 'Description',
    content: <div className={styles.panelLayout}><PanelContent panel={content.description} /></div>,
  }];
  for (const { key, label, panel } of panelTabs) {
    if (panel) tabs.push({ key, label, content: <div className={styles.panelLayout}><PanelContent panel={panel} /></div> });
  }

  const hasFaq = content.faq.length > 0;
  if (content.installation || hasFaq) {
    tabs.push({
      key: 'installation',
      label: hasFaq ? (content.installation ? 'Installation & FAQ' : 'FAQ') : 'Installation',
      content: <div className={styles.panelLayout}>
        {content.installation && <PanelContent panel={hasFaq
          ? { primaryHtml: content.installation.primaryHtml + content.installation.secondaryHtml, secondaryHtml: '' }
          : content.installation} />}
        {hasFaq && <div className={styles.faq}>
          <h4>Frequently Asked Questions</h4>
          {content.faq.map(({ question, answerHtml }) => (
            <details key={question}>
              <summary>{question}<ChevronDown size={17} aria-hidden="true" /></summary>
              <div className={styles.richCopy} dangerouslySetInnerHTML={{ __html: answerHtml }} />
            </details>
          ))}
        </div>}
      </div>,
    });
  }

  return (
    <section className={styles.details} aria-labelledby="product-details">
      <h2 id="product-details">Product details</h2>
      <ProductDetailsTabs label="Product details" tabs={tabs} />
      <Link className={`${styles.help} action-secondary`} href="/contact">
        Ask our team about this part <ActionArrow size={16} />
      </Link>
    </section>
  );
}
