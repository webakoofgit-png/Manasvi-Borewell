export function documentHtml(template, route, markup, services) {
  let head = "";
  const html = markup.replace(
    /<title>.*?<\/title>|<meta [^>]+>|<link [^>]+>/g,
    (tag) => {
      head += tag;
      return "";
    },
  );
  const output = template
    .replace("</head>", () => head + "</head>")
    .replace(
      '<div id="root"></div>',
      () =>
        '<div id="root" data-path="' +
        (route === "/" ? "" : route) +
        '">' +
        html +
        "</div>",
    );
  if (!services) return output;
  const safe = JSON.stringify(services).replaceAll("<", "\\u003c");
  return output.replace(
    "</head>",
    () =>
      '<script type="application/json" id="service-data">' +
      safe +
      "</script></head>",
  );
}
