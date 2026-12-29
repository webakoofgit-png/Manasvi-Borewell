import { useEffect, useRef, lazy, Suspense } from "react";
import { MediaProvider } from "./media";
const Admin = lazy(() => import("./Admin"));
import { Link, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Page, path } from "./pages";
import { Header, Footer, QuoteDialog } from "./Layout";
import { Metadata } from "./Metadata";
import pages from "./catalog.js";
import { track } from "./config";
function Site({ id }) {
  const dialog = useRef(null),
    personRef = useRef(null);
  const data = pages[id],
    onContact = id === "contact";
  const open = () =>
    onContact ? personRef.current.focus() : dialog.current.showModal();
  useEffect(() => {
    track("page_view", id);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [id]);
  return (
    <>
      <Metadata data={data} id={id} />
      <Header active={data.service ? "services" : id} open={open} />
      <main>
        <Page id={id} open={open} personRef={personRef} />
      </main>

      <Footer open={open} />
      {!onContact && <QuoteDialog service={data.service} dialog={dialog} />}
    </>
  );
}
function Legacy({ id }) {
  const { search, hash } = useLocation();
  return <Navigate replace to={path(id) + search + hash} />;
}
export function App() {
  return (
    <MediaProvider>
      <Routes>
        <Route
          path="/admin"
          element={
            <Suspense fallback={<p>Opening admin...</p>}>
              <Admin />
            </Suspense>
          }
        />
        {Object.keys(pages).flatMap((id) => [
          <Route
            key={id}
            path={path(id)}
            element={<Site key={id} id={id} />}
          />,
          <Route
            key={id + ".html"}
            path={"/" + id + ".html"}
            element={<Legacy id={id} />}
          />,
        ])}
        <Route
          path="*"
          element={
            <main className="wrap section">
              <title>Page not found | MANASVI INFRA ENGINEERING</title>
              <meta name="robots" content="noindex" />
              <h1>Page not found</h1>
              <Link to="/">Return home</Link>
            </main>
          }
        />
      </Routes>
    </MediaProvider>
  );
}
