import { useEffect, useState } from "react";

import {
  Plus,
  Pencil,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  LayoutDashboard,
  RefreshCw,
  Mail,
  LockKeyhole,
  MapPin,
  ImagePlus,
  Video,
  Images,
  Inbox,
  BriefcaseBusiness,
  HardHat,
  LogOut,
  Phone,
  MessageCircle,
  Trash2,
  Check,
  Eye,
  EyeOff,
} from "lucide-react";
import { enabled, url, video } from "./media";
import { videos } from "./ProjectVideos";
import { useCatalog } from "./Services";
import pages from "./catalog";
import business from "./business.json" with { type: "json" };
import "./admin.css";

const tabs = [
  ["Enquiries", Inbox, "Call or message customers"],
  ["Banners", Images, "Change homepage images"],
  ["Services", HardHat, "Add or update services"],
  ["Projects", BriefcaseBusiness, "Add project photos and videos"],
  ["Photos", ImagePlus, "Manage gallery photos"],
  ["Videos", Video, "Manage gallery videos"],
];
const groups = {
  Banners: [
    ["banner-0", "Trenchless drilling", "hdd-960.webp"],
    ["banner-1", "Industrial sites", "industry.webp"],
    ["banner-2", "Farms and housing societies", "farm.webp"],
  ],
  Services: pages.index.cards.map(([id, , name]) => ["service-" + id, name]),
  Projects: pages.projects.scenes.map((s) => [
    "project-" + s.service,
    s.name,
    s.photo,
  ]),
  Photos: [["gallery", "Gallery photos"]],
  Videos: [["gallery", "Gallery videos"]],
};
async function request(action, data) {
  const multipart = data instanceof FormData;
  const response = await fetch("/api/" + action, {
    cache: "no-store",
    ...(data
      ? {
          method: "POST",
          headers: multipart ? {} : { "Content-Type": "application/json" },
          body: multipart ? data : JSON.stringify(data),
        }
      : {}),
  });
  if (!response.ok) {
    if (response.status === 401 && action !== "login")
      window.dispatchEvent(new Event("signed-out"));
    throw Object.assign(Error("Request failed"), { status: response.status });
  }
  return response.json();
}
function Login({ reset, done }) {
  const [forgot, setForgot] = useState(false),
    [visible, setVisible] = useState(false),
    [note, setNote] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const { email, password } = Object.fromEntries(
      new FormData(e.currentTarget),
    );
    setBusy(true);
    setNote("");
    try {
      if (reset) {
        await request("reset", { password, token: reset });
        done(false);
        setNote("Password saved. Sign in with your new password.");
      } else if (forgot) {
        await request("forgot", { email });
        setNote("Check your email for a password reset link.");
      } else {
        await request("login", { email, password });
        done(true);
      }
    } catch (error) {
      if (error.status === 429)
        return setNote(
          "Too many attempts. Wait 10 minutes before trying again.",
        );
      if (error.status === 403)
        return setNote(
          "Open the admin page at the configured website address and try again.",
        );
      if (!error.status || error.status >= 500)
        return setNote(
          "Cannot reach the admin service. Please try again in a moment.",
        );
      setNote(
        reset
          ? "Try a new password or request a fresh link."
          : forgot
            ? "Could not send a link. Please try again."
            : "Check your email and password and try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="login-layout">
      <div className="login-landscape">
        <Brand />
        <span className="admin-location">
          <MapPin size={16} />
          Panvel, Maharashtra
        </span>
      </div>
      <div className="login-side">
        <a className="back-site" href="/">
          <ArrowLeft size={17} /> Back to website
        </a>
        <form className="login" onSubmit={submit} onInput={() => setNote("")}>
          <div className="login-intro">
            <span className="admin-label">Admin portal</span>
            <h1>
              {reset
                ? "New password"
                : forgot
                  ? "Reset password"
                  : "Welcome back"}
            </h1>
            <p>
              {reset
                ? "Choose a password with at least 10 characters."
                : forgot
                  ? "Enter your admin email to receive a reset link."
                  : "Sign in to manage your website and enquiries."}
            </p>
          </div>
          {!reset && (
            <label>
              Email address
              <span className="field-wrap">
                <Mail size={18} />
                <input
                  name="email"
                  required
                  type="email"
                  placeholder="name@example.com"
                  autoComplete="username"
                  defaultValue={
                    import.meta.env.LOCAL_ADMIN ? business.email : ""
                  }
                />
              </span>
            </label>
          )}
          {!forgot && (
            <div className="password-field">
              <label htmlFor="admin-password">
                {reset ? "New password" : "Password"}
              </label>
              <div className="field-wrap">
                <LockKeyhole size={18} />
                <input
                  id="admin-password"
                  type={visible ? "text" : "password"}
                  required
                  name="password"
                  placeholder={
                    reset ? "Choose a new password" : "Enter your password"
                  }
                  minLength={reset ? 10 : 1}
                  autoComplete={reset ? "new-password" : "current-password"}
                />
                <button
                  type="button"
                  aria-label={visible ? "Hide password" : "Show password"}
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
          )}
          <button className="primary" disabled={!enabled || busy}>
            {busy
              ? "Please wait…"
              : reset
                ? "Save password"
                : forgot
                  ? "Email me a link"
                  : "Sign in"}{" "}
            <ArrowRight size={18} />
          </button>
          {!reset && enabled && !import.meta.env.LOCAL_ADMIN && (
            <button
              className="text-action"
              type="button"
              onClick={() => {
                setForgot(!forgot);
                setNote("");
              }}
            >
              {forgot ? "Back to sign in" : "Forgot password?"}
            </button>
          )}
          <p role="status">
            {enabled
              ? note
              : "The admin server is offline. Start the Express backend to sign in."}
          </p>
        </form>
      </div>
    </div>
  );
}
async function prepare(file, movie) {
  if (file.size > 50000000) throw Error("Choose a file smaller than 50 MB.");
  if (movie) {
    if (["video/mp4", "video/webm"].includes(file.type)) return file;
    throw Error("Choose an MP4 or WebM video.");
  }
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw Error("Choose a JPG, PNG or WebP photo.");
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1920 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob?.type === "image/webp"
          ? resolve(blob)
          : reject(Error("Please choose a different photo.")),
      "image/webp",
      0.85,
    ),
  );
}
function Preview({ src, movie }) {
  return movie ? (
    <video src={src} controls playsInline preload="metadata" />
  ) : (
    <img src={src} alt="Photo preview" />
  );
}
function Upload({ slot, multi, movie, replace, save, cancel }) {
  const label = replace
    ? movie
      ? "Change video"
      : "Change photo"
    : movie
      ? "Add videos"
      : multi
        ? "Add photos"
        : "Choose photo";
  const [files, setFiles] = useState([]),
    [busy, setBusy] = useState(false),
    [note, setNote] = useState("");
  useEffect(
    () => () => files.forEach((f) => URL.revokeObjectURL(f.src)),
    [files],
  );
  async function choose(e) {
    const input = Array.from(e.target.files);
    e.target.value = "";
    if (!input.length) return;
    setBusy(true);
    setNote("Preparing preview…");
    const ready = [];
    try {
      for (const f of input) {
        const blob = await prepare(f, movie);
        ready.push({
          blob,
          src: URL.createObjectURL(blob),
          movie,
        });
      }
      setFiles(ready);
      setNote("");
    } catch (err) {
      ready.forEach((f) => URL.revokeObjectURL(f.src));
      setNote(
        err instanceof DOMException
          ? "Cannot open this file. Try another photo."
          : err.message,
      );
    } finally {
      setBusy(false);
    }
  }
  async function publish() {
    setBusy(true);
    let i = 0;
    try {
      for (const f of files) {
        setNote("Saving " + (i + 1) + " of " + files.length + "…");
        await save(slot, f.blob, replace);
        i++;
      }
      setFiles([]);
      setNote("Saved to the website.");
      cancel();
    } catch {
      if (i)
        setFiles(
          files
            .slice(i)
            .map((f) => ({ ...f, src: URL.createObjectURL(f.blob) })),
        );
      setNote(
        "Saved " +
          i +
          " of " +
          files.length +
          ". Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="upload">
      {!files.length ? (
        <label className="primary picker">
          {movie ? <Video /> : <ImagePlus />}
          {label}
          <input
            aria-label={label}
            type="file"
            disabled={busy}
            multiple={multi && !replace}
            accept={
              movie ? "video/mp4,video/webm" : "image/jpeg,image/png,image/webp"
            }
            onChange={choose}
          />
        </label>
      ) : (
        <>
          <h3>Preview</h3>
          <div className="thumbs">
            {files.map((f) => (
              <Preview key={f.src} src={f.src} movie={f.movie} />
            ))}
          </div>
          <button disabled={busy} className="primary" onClick={publish}>
            <Check />
            Save to website
          </button>
        </>
      )}
      {(files.length > 0 || (replace && multi)) && (
        <button
          disabled={busy}
          onClick={() => {
            setFiles([]);
            setNote("");
            cancel();
          }}
        >
          Cancel
        </button>
      )}
      <p role="status">{note}</p>
    </div>
  );
}
function ServiceForm({ service, onSave, cancel }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const name = values.get("name").trim();
    if (!name) return setError("Enter a service name.");
    setBusy(true);
    try {
      onSave(
        await request("services", {
          name,
          description: values.get("description"),
          slug: service?.slug,
        }),
      );
    } catch (err) {
      setError(
        err.status === 409
          ? "This service already exists. Choose a different name."
          : err.status === 401
            ? "Please sign in again."
            : "Could not save the service. Please try again.",
      );
      setBusy(false);
    }
  }
  return (
    <form className="panel service-form" onSubmit={submit}>
      <h2>{service ? "Edit service" : "Add service"}</h2>
      <label>
        Service name
        <input
          name="name"
          autoFocus
          required
          maxLength={100}
          defaultValue={service?.name}
          placeholder="e.g. Water tank cleaning"
        />
      </label>
      <label>
        Short description (optional)
        <textarea
          name="description"
          rows={4}
          maxLength={500}
          defaultValue={service?.description}
          placeholder="What does this service include?"
        />
      </label>
      <p>
        {service
          ? "Saving updates the website immediately."
          : "Publishing adds this service to the website. You can add a photo next."}
      </p>
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        <button disabled={busy} className="primary">
          {busy ? "Saving..." : service ? "Save changes" : "Publish service"}
        </button>
        <button type="button" disabled={busy} onClick={cancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
function serviceOption(row) {
  return ["service-" + row.slug, row.name, null, row];
}
function Manager({ group, items, setItems }) {
  const [selected, setSelected] = useState(null),
    [movie, setMovie] = useState(group === "Videos"),
    [replace, setReplace] = useState(null),
    [note, setNote] = useState("");
  const multi = ["Projects", "Photos", "Videos"].includes(group);
  const { extra, setExtra, loading, failed } = useCatalog();
  const [editing, setEditing] = useState(false);
  const services = group === "Services";
  const options = services
    ? [...extra.map(serviceOption), ...groups.Services]
    : groups[group];
  const [slot, name, photo] = selected || options[0];
  const rows = items.filter((x) => x.slot === slot && video(x.path) === movie);
  async function save(slot, file, old) {
    const data = new FormData();
    data.set("slot", slot);
    if (old) {
      data.set("id", old.id);
      data.set("path", old.path);
    }
    if (file) data.set("file", file);
    const row = file
      ? await request("upload", data)
      : await request("hide", { slot });
    setItems((list) => [row, ...list.filter((x) => x.id !== row.id)]);
  }
  async function remove(row) {
    if (
      !confirm(
        multi
          ? "Remove this from the website?"
          : "Remove this photo and return to the original layout?",
      )
    )
      return;
    try {
      await request("remove", { id: row.id, path: row.path });
      setItems((list) => list.filter((x) => x.id !== row.id));
      setReplace(null);
    } catch {
      setNote("Could not remove. Refresh and try again.");
    }
  }
  async function toggle(key, hidden) {
    try {
      if (hidden) {
        await request("remove", { id: hidden.id, path: null });
        setItems((list) => list.filter((x) => x.id !== hidden.id));
      } else await save("clip-" + key, null, null);
    } catch {
      setNote("Could not change this video. Try again.");
    }
  }
  if (editing)
    return (
      <ServiceForm
        service={selected?.[3]}
        cancel={() => setEditing(false)}
        onSave={(row) => {
          setExtra((list) => [
            row,
            ...list.filter((item) => item.slug !== row.slug),
          ]);
          setSelected(serviceOption(row));
          setEditing(false);
          setNote("Service saved.");
          window.scrollTo(0, 0);
        }}
      />
    );
  if (options.length > 1 && !selected)
    return (
      <>
        {services && (
          <div className="actions">
            <button
              className="primary"
              disabled={loading}
              onClick={() => setEditing(true)}
            >
              <Plus size={18} />
              Add service
            </button>
            {failed && (
              <span role="alert">
                Could not load added services. Refresh to try again.
              </span>
            )}
          </div>
        )}
        <div className="tiles choices">
          {options.map((o) => {
            const row = items.find((x) => x.slot === o[0] && !video(x.path));
            return (
              <button
                key={o[0]}
                className="panel tile"
                onClick={() => {
                  setSelected(o);
                  window.scrollTo(0, 0);
                }}
              >
                {row || o[2] ? (
                  <img alt="" src={row ? url(row.path) : "/assets/" + o[2]} />
                ) : (
                  <ImagePlus />
                )}
                <strong>{o[1]}</strong>
                <ChevronRight size={18} />
              </button>
            );
          })}
        </div>
      </>
    );
  return (
    <>
      {selected && (
        <button
          onClick={() => {
            setSelected(null);
            setMovie(false);
            setReplace(null);
            setNote("");
          }}
        >
          <ArrowLeft />
          All {group.toLowerCase()}
        </button>
      )}
      <section className="panel">
        {selected && <h2>{name}</h2>}
        {selected?.[3] && (
          <>
            {selected[3].description && <p>{selected[3].description}</p>}
            <div className="actions">
              <button onClick={() => setEditing(true)}>
                <Pencil size={16} />
                Edit details
              </button>
              <a href={"/" + selected[3].slug} target="_blank" rel="noreferrer">
                View service <ArrowUpRight size={16} />
              </a>
            </div>
          </>
        )}
        {group === "Projects" && (
          <div
            className="media-options"
            role="group"
            aria-label="Project media"
          >
            {[false, true].map((isVideo) => (
              <button
                key={String(isVideo)}
                aria-pressed={movie === isVideo}
                onClick={() => {
                  if (movie === isVideo) return;
                  setMovie(isVideo);
                  setNote("");
                  setReplace(null);
                }}
              >
                {isVideo ? <Video size={20} /> : <Images size={20} />}
                {isVideo ? "Videos" : "Photos"}
              </button>
            ))}
          </div>
        )}
        {!movie && !rows.length && photo && (
          <img src={"/assets/" + photo} alt="Original photo" />
        )}
        {!multi && rows.length > 0 && <Preview src={url(rows[0].path)} />}
        <Upload
          key={slot + "-" + movie + "-" + (replace?.id || "new")}
          slot={slot}
          multi={multi}
          movie={movie}
          replace={multi ? replace : rows[0]}
          save={save}
          cancel={() => setReplace(null)}
        />
        {!multi && rows.length > 0 && (
          <button className="danger" onClick={() => remove(rows[0])}>
            Remove photo
          </button>
        )}
        {multi && (
          <small>
            {movie ? "MP4 or WebM videos" : "JPG, PNG or WebP photos"} up to 50
            MB each.
          </small>
        )}
        <p role="alert">{note}</p>
      </section>
      {multi && (
        <div className="tiles">
          {rows.map((row) => (
            <div className="panel" key={row.id}>
              <Preview src={url(row.path)} movie={video(row.path)} />
              <div className="actions">
                <button
                  onClick={() => {
                    setReplace(row);
                    window.scrollTo(0, 0);
                  }}
                >
                  Replace
                </button>
                <button className="danger" onClick={() => remove(row)}>
                  <Trash2 size={17} />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {group === "Videos" && (
        <>
          <h2>Original videos</h2>
          <div className="tiles original-clips">
            {videos.map(([, key, title]) => {
              const hidden = items.find((x) => x.slot === "clip-" + key);
              return (
                <div className="panel" key={key}>
                  <img
                    loading="lazy"
                    src={"/assets/video-" + key + ".jpg"}
                    alt=""
                  />
                  <strong>{title}</strong>
                  <button onClick={() => toggle(key, hidden)}>
                    {hidden ? (
                      <>
                        <Eye />
                        Show video
                      </>
                    ) : (
                      <>
                        <EyeOff />
                        Hide video
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}

function InboxList({ leads, setLeads }) {
  const [error, setError] = useState("");
  async function change(row, remove) {
    if (remove && !confirm("Permanently delete this enquiry?")) return;
    try {
      await request(remove ? "delete-enquiry" : "contacted", {
        id: row.id,
        contacted: !row.contacted,
      });
      setLeads((list) =>
        remove
          ? list.filter((x) => x.id !== row.id)
          : list.map((x) =>
              x.id === row.id ? { ...x, contacted: !row.contacted } : x,
            ),
      );
    } catch {
      setError("Please refresh and try again.");
    }
  }
  return (
    <>
      <p role="alert">{error}</p>
      {!leads.length && (
        <div className="panel empty-inbox">
          <Inbox size={34} />
          <h2>No enquiries yet</h2>
          <p>New messages from your website will appear here.</p>
        </div>
      )}
      {leads.map((row) => {
        const d = row.details,
          number = d.callback.replace(/\D/g, "").replace(/^0(?=\d{10}$)/, "");
        const phone = number.length === 10 ? "91" + number : number;
        return (
          <article className="panel" key={row.id}>
            <small className="lead-meta">
              <span className={row.contacted ? "contacted" : "unread"}>
                {row.contacted ? "Contacted" : "New"}
              </span>
              {new Date(row.created_at).toLocaleString("en-IN")}
            </small>
            <h2>{d.person || d.customer || d.town}</h2>
            <strong>
              {d.service || d.kind} · {d.place || d.region}
            </strong>
            <p>{d.notes || d.review || d.message || d.landmark}</p>
            <p>
              {d.callback} {d.email}
            </p>
            {!row.emailed && <small>Email alert unconfirmed</small>}
            <div className="actions">
              <a className="primary" href={"tel:+" + phone}>
                <Phone size={18} />
                Call
              </a>
              <a href={"https://wa.me/" + phone}>
                <MessageCircle size={18} />
                WhatsApp
              </a>
            </div>
            <div className="actions">
              <button onClick={() => change(row, false)}>
                {row.contacted ? "Mark as new" : "Mark as contacted"}
              </button>
              <button
                className="danger"
                aria-label="Delete enquiry"
                onClick={() => change(row, true)}
              >
                <Trash2 size={18} />
              </button>
            </div>
          </article>
        );
      })}
    </>
  );
}
function Brand() {
  return (
    <a href="/" className="admin-brand">
      <img src="/assets/mark.webp" alt="" width="48" />
      <span>
        Manasvi<small>Infra Engineering</small>
      </span>
    </a>
  );
}
function Dashboard({ count, total, open }) {
  function card([label, Icon, hint]) {
    return (
      <button
        className={"dash-card panel card-" + label}
        key={label}
        onClick={() => open(label)}
      >
        <span className="dash-icon">
          <Icon size={24} />
        </span>
        <span className="dash-copy">
          <strong>{label}</strong>
          <small>{hint}</small>
        </span>
        <ChevronRight className="dash-chevron" size={19} />
      </button>
    );
  }
  return (
    <>
      <section className="admin-feature">
        <span className="admin-label">
          <Inbox size={17} /> Enquiries
        </span>
        <h2>
          {count === 0
            ? "No new enquiries"
            : count + " new " + (count === 1 ? "enquiry" : "enquiries")}
        </h2>
        <button onClick={() => open("Enquiries")}>
          View inbox {total > 0 && "(" + total + ")"} <ArrowRight size={17} />
        </button>
      </section>
      <h2 className="group-title">Website content</h2>
      <div className="dash-cards">{tabs.slice(1, 4).map(card)}</div>
      <h2 className="group-title">Gallery</h2>
      <div className="dash-cards gallery-cards">{tabs.slice(4).map(card)}</div>
    </>
  );
}
function Workspace({ signOut }) {
  const [tab, setTab] = useState(""),
    [items, setItems] = useState([]),
    [leads, setLeads] = useState([]),
    [state, setState] = useState("Loading…"),
    [reload, setReload] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [updated, setUpdated] = useState(null);
  function open(label) {
    setTab(label);
    if (!label || label === "Enquiries") setReload((n) => n + 1);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  useEffect(() => {
    let active = true;
    async function load() {
      setRefreshing(true);
      try {
        const [media, records] = await Promise.all([
          request("media"),
          request("inbox"),
        ]);
        if (active) {
          setItems(media);
          setLeads(records);
          setState("");
          setUpdated(new Date());
        }
      } catch {
        if (active)
          setState(
            "Could not open your dashboard. Check your connection and admin access.",
          );
      } finally {
        if (active) setRefreshing(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [reload]);
  const count = leads.filter((l) => !l.contacted).length;
  const heading = tab || "Dashboard";
  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <Brand />
        <div
          role="navigation"
          aria-label="Admin sections"
          className="side-links"
        >
          {[["", LayoutDashboard], ...tabs].map(([label, Icon]) => (
            <div key={label}>
              {label === "Banners" && (
                <span className="side-label">Website content</span>
              )}
              {label === "Photos" && (
                <span className="side-label">Gallery</span>
              )}
              <button
                aria-current={tab === label ? "page" : undefined}
                onClick={() => open(label)}
              >
                <Icon size={19} />
                {label || "Dashboard"}
                {label === "Enquiries" && count > 0 && (
                  <span className="new-count">{count}</span>
                )}
              </button>
            </div>
          ))}
        </div>
        <div className="side-end">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            aria-label="View website"
          >
            <ArrowUpRight size={19} />
            <span>View website</span>
          </a>
          <button onClick={signOut}>
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>
      <div className="admin-content">
        {tab && (
          <button className="return-dashboard" onClick={() => open("")}>
            <ArrowLeft size={17} />
            Dashboard
          </button>
        )}
        <div className="workspace-head">
          <h1>{heading}</h1>
          {(!tab || tab === "Enquiries" || state) && (
            <div className="refresh-info">
              <small aria-live="polite">
                {updated &&
                  "Updated " +
                    updated.toLocaleTimeString("en-IN", {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
              </small>
              <button
                className="refresh"
                disabled={refreshing}
                onClick={() => setReload((n) => n + 1)}
              >
                <RefreshCw size={16} />
                {refreshing ? "Refreshing…" : "Refresh"}
              </button>
            </div>
          )}
        </div>
        {state ? (
          <p role="status">{state}</p>
        ) : !tab ? (
          <Dashboard count={count} total={leads.length} open={open} />
        ) : tab === "Enquiries" ? (
          <InboxList leads={leads} setLeads={setLeads} />
        ) : (
          <Manager key={tab} group={tab} items={items} setItems={setItems} />
        )}
      </div>
    </div>
  );
}
export default function Admin() {
  const [user, setUser] = useState(enabled ? null : false);
  const [reset, setReset] = useState(() =>
    new URLSearchParams(location.hash.slice(1)).get("reset"),
  );
  const [error, setError] = useState("");
  useEffect(() => {
    if (!enabled) return;
    if (reset) {
      setUser(false);
      history.replaceState(null, "", location.pathname);
      return;
    }
    let active = true;
    request("session")
      .then((value) => {
        if (active) setUser(value);
      })
      .catch(() => {
        if (active) {
          setUser(false);
          setError("Cannot connect to the server. Please refresh.");
        }
      });
    const expire = () => setUser(false);
    window.addEventListener("signed-out", expire);
    return () => {
      active = false;
      window.removeEventListener("signed-out", expire);
    };
  }, [reset]);
  async function signOut() {
    try {
      await request("logout", {});
      setUser(false);
      setError("");
    } catch {
      setError("Sign out failed. Please try again.");
    }
  }
  return (
    <main className="admin">
      <p role="alert">{error}</p>
      {user === null ? (
        <div className="admin-loading" role="status">
          Opening admin…
        </div>
      ) : user && !reset ? (
        <Workspace signOut={signOut} />
      ) : (
        <Login
          reset={reset}
          done={(signedIn) => {
            setReset(null);
            setUser(signedIn);
          }}
        />
      )}
    </main>
  );
}
