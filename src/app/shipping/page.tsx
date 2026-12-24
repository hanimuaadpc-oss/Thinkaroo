export default function ShippingPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-12 sm:px-6">
      <h1 className="font-heading text-3xl font-semibold text-ink sm:text-4xl">
        Shipping Policy
      </h1>
      <p className="text-base leading-relaxed text-ink/85">
        We ship across India from our studio. Orders are dispatched within 1–2
        business days.
      </p>
      <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink/85">
        <li>Standard shipping: ₹69 on orders below ₹699.</li>
        <li>Free shipping on orders of ₹699 and above.</li>
        <li>Estimated delivery: 3–6 business days depending on your pin code.</li>
      </ul>
    </div>
  );
}
