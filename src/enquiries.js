export const limits = {
  contact: { person: 70, email: 254, place: 100, message: 1000 },
  quote: { person: 70, place: 100, service: 100, notes: 450 },
  coverage: { town: 80, region: 100, landmark: 300 },
  feedback: { customer: 80, place: 100, review: 800 },
};
export const validEmail = (value) =>
  /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(value);
export function validate(input, services) {
  if (typeof input?.kind !== "string" || !Object.hasOwn(limits, input.kind))
    return null;
  const { kind } = input;
  const record = { kind };
  for (const [field, max] of Object.entries({
    ...limits[kind],
    callback: 25,
  })) {
    const value = input[field] ?? "";
    if (
      typeof value !== "string" ||
      value.length > max ||
      (!value.trim() && !["notes", "landmark"].includes(field))
    )
      return null;
    record[field] = value.trim();
  }
  const digits = record.callback.replace(/\D/g, "");
  if (
    !/^\+?[\d() -]+$/.test(record.callback) ||
    !/^\d{8,15}$/.test(digits) ||
    /^(\d)\1+$/.test(digits) ||
    /^(?:91|0)(\d)\1{9}$/.test(digits)
  )
    return null;
  if (
    kind === "quote" &&
    !["Help me choose", ...services].includes(record.service)
  )
    return null;
  if (kind === "contact" && !validEmail(record.email)) return null;
  return record;
}
export function message(d) {
  if (d.kind === "contact")
    return [
      "Hello MANASVI INFRA ENGINEERING,",
      "Name: " + d.person,
      "Email: " + d.email,
      "Phone: " + d.callback,
      "Location: " + d.place,
      "Message: " + d.message,
    ].join("\n");
  if (d.kind === "coverage")
    return `Does MANASVI INFRA ENGINEERING serve ${d.town}, ${d.region}? Please confirm availability and transport charges. ${d.landmark}`.trim();
  if (d.kind === "feedback")
    return `Feedback for MANASVI INFRA ENGINEERING from ${d.customer} regarding ${d.place}: ${d.review}`;
  return [
    "Hello MANASVI INFRA ENGINEERING, I would like a quotation.",
    "Name: " + d.person,
    "Site: " + d.place,
    "Service: " + d.service,
    d.notes,
  ]
    .join("\n")
    .trim();
}
export const extras = {
  survey: "Groundwater survey",
  travel: "Transport and labour",
  outer: "Additional outer casing",
  fittings: "Welding, collar and cap",
  flushing: "Water injection and flushing",
  taxes: "Taxes",
};
export function estimate({ depth, rate, casing, price, other, ...items }) {
  const amounts = Object.keys(extras).map((key) => items[key] ?? 0);
  if (
    ![depth, rate, casing, price, other, ...amounts].every(
      (x) => Number.isFinite(x) && x >= 0 && x <= 10000000,
    ) ||
    !depth ||
    !rate
  )
    return "Check the drilling depth and rates.";
  if (casing > depth)
    return "Check the casing length against the drilling depth.";
  if (Boolean(casing) !== Boolean(price))
    return "Enter both the casing length and casing rate.";
  const drilling = depth * rate,
    pipe = casing * price;
  const money = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format;
  const additional = amounts.reduce((sum, value) => sum + value, other);
  return `Estimated total ${money(drilling + pipe + additional)}\nDrilling ${money(drilling)} · Casing ${money(pipe)} · Additional charges ${money(additional)}`;
}
