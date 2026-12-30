import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { App } from "./App";
import pages from "./catalog";
import { path } from "./pages";
export { site, storage } from "./config";
export const routes = Object.keys(pages).map(path);
export function render(location, initialServices) {
  return renderToString(
    <StaticRouter location={location}>
      <App initialServices={initialServices} />
    </StaticRouter>,
  );
}
