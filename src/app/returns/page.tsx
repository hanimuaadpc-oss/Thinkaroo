export default function ReturnsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-12 sm:px-6">
      <h1 className="font-heading text-3xl font-semibold text-ink sm:text-4xl">
        Returns & Refunds
      </h1>
      <p className="text-base leading-relaxed text-ink/85">
        If your stationery arrives damaged or you received the wrong item, we
        offer a 7-day easy replacement or refund.
      </p>
      <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink/85">
        <li>Email hello@thinkaroo.in within 7 days of delivery with your order number and a photo.</li>
        <li>Unused items in original packaging are eligible for return.</li>
        <li>Approved refunds are processed to your original payment method within 5–7 business days.</li>
      </ul>
    </div>
  );
}
