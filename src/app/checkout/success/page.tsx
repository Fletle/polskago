import Link from "next/link";
import { Check, PartyPopper } from "lucide-react";
import Stripe from "stripe";

export default async function CheckoutSuccess({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string; plan?: string; session_id?: string }>;
}) {
  const params = await searchParams;
  const isDemo = params.demo === "1";
  let verified = false;

  if (!isDemo && params.session_id && process.env.STRIPE_SECRET_KEY) {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.retrieve(params.session_id);
    verified = session.status === "complete";
  }

  return (
    <main className="checkout-page success-page">
      <div className="checkout-shell checkout-success">
        <div className="success-icon"><PartyPopper size={48} /></div>
        <div className="checkout-brand">POLSKA<span>GO</span></div>
        <h1>{isDemo ? "Демо-оплата завершена" : verified ? "Оплата подтверждена" : "Checkout завершён"}</h1>
        <p className="checkout-lead">
          {isDemo
            ? "Это была симуляция: деньги не списывались и подписка не создавалась. Пользовательский путь работает до финального экрана."
            : "Stripe вернул пользователя на сайт. Следующий production-шаг — связать подписку с аккаунтом через webhook и базу данных."}
        </p>
        <div className="success-note"><Check size={19} /> {isDemo ? "Безопасно: это только демонстрация" : "Stripe session получена"}</div>
        <Link className="button button-primary checkout-button" href="/">Вернуться на главную</Link>
      </div>
    </main>
  );
}
