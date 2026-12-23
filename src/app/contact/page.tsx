export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
      <h1 className="font-heading text-3xl font-semibold text-ink sm:text-4xl">
        Contact Us
      </h1>
      <p className="text-base leading-relaxed text-ink/85">
        Have a question about an order, bulk gifting, or our stationery? We&apos;d
        love to help.
      </p>
      <div className="rounded-3xl border border-sky/30 bg-sunshine/25 p-6 space-y-2 text-sm">
        <p>
          <strong>Email:</strong> hello@thinkaroo.in
        </p>
        <p>
          <strong>Support Hours:</strong> Monday – Saturday, 10:00 AM – 6:00 PM
          IST
        </p>
      </div>
    </div>
  );
}
