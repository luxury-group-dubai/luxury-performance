import Link from 'next/link';
import { ShopProductLink } from '@/components/shop/shop-product-link';
import { vehicleBrowseHref } from '@/lib/shop/routes';
import { EditorialSection } from './vehicle-editorial';

export function TwelveCilindriEditorial({ coupe = false }: { coupe?: boolean }) {
  return <EditorialSection car={coupe ? 'Ferrari 12Cilindri Coupé' : 'Ferrari 12Cilindri'}>
    {coupe ? <>
      <p>
        On the 12Cilindri Coupé, you can change the sound of the V12 and keep the rear of the car looking just as Ferrari designed it.
        The <ShopProductLink handle="novitec-ferrari-12cilindri-f1-012-70" prefetch={false}>NOVITEC valved exhaust</ShopProductLink> uses the original tailpipes.
        The <ShopProductLink handle="capristo-02fe14903010" prefetch={false}>CAPRISTO system</ShopProductLink> frames the outlets in carbon fibre and gives you a choice of tailpipe insert colours. CAPRISTO specifies this system for motorsport use only.
      </p>
      <p>
        A slim <ShopProductLink handle="novitec-rearspoiler-carbon-12cilindri-coupe" prefetch={false}>NOVITEC carbon rear spoiler</ShopProductLink> follows the edge of the Coupé’s boot lid.
        At the front, it’s worth considering the lip and suspension together. If you’re lowering the car, our Al Quoz team can help you check how much clearance you’ll have on the ramp into your garage.
      </p>
    </> : <>
      <p>
        The <Link href={vehicleBrowseHref('ferrari', '12cilindri', 'coupe') + '#parts'}>12Cilindri Coupé</Link> and <Link href={vehicleBrowseHref('ferrari', '12cilindri', 'spider') + '#parts'}>12Cilindri Spider</Link> share several options for wheels and suspension.
        The same <ShopProductLink handle="novitec-ferrari-12cilindri-f4-012-70" prefetch={false}>NOVITEC NF9 forged wheels</ShopProductLink> fit both cars, and NOVITEC’s sport springs work with Ferrari’s factory lift system.
        The differences are easier to spot at the rear, where the Spider’s folding roof changes the shape of the bodywork behind the seats.
      </p>
      <p>
        When comparing exhaust notes, listen to a recording from inside your version of the car. A microphone behind the tailpipes misses the difference between hearing the V12 through the Coupé’s rear glass and hearing it with the Spider’s roof down.
        Both <Link href="/brands/novitec/ferrari/12cilindri">NOVITEC</Link> and <Link href="/brands/capristo">CAPRISTO</Link> offer valved exhausts for either body style.
      </p>
    </>}
  </EditorialSection>;
}
