'use client';

import { ActionArrow } from '@/components/action-arrow';
import { ActionLabel } from '@/components/action-label';
import { useShopCart } from '@/components/shop/cart-provider';
import styles from '../tuning.module.css';

type Props = {
  handle: string;
  title: string;
  variantId: string;
  variantTitle: string;
  availableForSale: boolean;
};

export function ObdAddToCart({ handle, title, variantId, variantTitle, availableForSale }: Props) {
  const { add, busy } = useShopCart();
  const label = availableForSale ? (busy ? 'Adding…' : 'Add to cart') : 'Out of stock';

  return (
    <button
      type="button"
      className={`${styles.primary} button-squircle`}
      disabled={!availableForSale || busy}
      onClick={() => add({ handle, title, variantId, variantTitle, quantity: 1 })}
    >
      <ActionLabel>{label}</ActionLabel>
      {availableForSale && <ActionArrow direction="right" size={17} />}
    </button>
  );
}
