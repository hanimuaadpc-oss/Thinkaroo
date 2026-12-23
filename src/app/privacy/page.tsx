export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-12 sm:px-6">
      <h1 className="font-heading text-3xl font-semibold text-ink sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="text-base leading-relaxed text-ink/85">
        Thinkaroo respects your privacy. We collect only the information needed
        to process your orders, deliver your stationery, and support your
        account.
      </p>
      <p className="text-sm leading-relaxed text-ink/80">
        We never store card or UPI credentials on our servers; all payments are
        processed securely through Razorpay.
      </p>
    </div>
  );
}
