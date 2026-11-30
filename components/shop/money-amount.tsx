import { moneyParts, type Money } from '@/lib/shop/types';
import styles from './money-amount.module.css';

export function CurrencyMark({ code }: { code: string }) {
  return code === 'AED' ? <>
    <span className="sr-only">UAE dirhams</span>
    <span className={styles.dirham} aria-hidden="true" />
  </> : code;
}

export function MoneyAmount({ price }: { price: Money }) {
  return <span className={styles.amount}>
    {moneyParts(price).map((part, index) => part.type === 'currency' && price.currencyCode === 'AED'
      ? <CurrencyMark key={index} code={price.currencyCode} />
      : part.value)}
  </span>;
}

/** Chat cards receive already formatted prices from the recommendations service. */
export function PriceText({ text }: { text: string }) {
  const [prefix, ...amounts] = text.split(/\bAED(?=\s*\d)/);
  return <>{prefix}{amounts.map((amount, index) =>
    <span key={index} className={styles.amount}><CurrencyMark code="AED" />{amount}</span>
  )}</>;
}
