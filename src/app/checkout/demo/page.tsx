import Link from "next/link";
import { Check, CreditCard, LockKeyhole, ShieldAlert } from "lucide-react";
import { getPaidPlan } from "../../../lib/plans";

export default async function DemoCheckout({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string }>;
}) {
  const { plan: planId = "full" } = await searchParams;
  const plan = getPaidPlan(planId);

  return (
    <main className="checkout-page">
      <div className="checkout-shell">
        <div className="demo-banner"><ShieldAlert size={19} /> DEMO MODE — деньги не списываются</div>
        <div className="checkout-brand">POLSKA<span>GO</span></div>
        <h1>Проверь путь оплаты</h1>
        <p className="checkout-lead">Stripe-ключ ещё не подключён, поэтому это прозрачная симуляция checkout. Она позволяет проверить продуктовый flow без банковской карты.</p>
        <div className="checkout-order">
          <div><span>Подписка</span><strong>{plan.productName}</strong></div>
          <div className="checkout-price"><strong>{plan.amount / 100} zł</strong><span>/ месяц</span></div>
        </div>
        <ul className="checkout-list">
          <li><Check size={18} /> Никаких реальных платежей</li>
          <li><Check size={18} /> После подключения ключа откроется Stripe Checkout</li>
          <li><Check size={18} /> Цена и тариф уже передаются через backend</li>
        </ul>
        <Link className="button button-primary checkout-button" href={`/checkout/success?demo=1&plan=${plan.id}`}>
          <CreditCard size={19} /> Имитировать успешную оплату
        </Link>
        <Link className="checkout-back" href="/#pricing">Вернуться к тарифам</Link>
        <div className="checkout-secure"><LockKeyhole size={15} /> В live-режиме данные карты обрабатывает Stripe</div>
      </div>
    </main>
  );
}
