import { useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Link } from "react-router-dom";
import tata from "./videos/HDD work Tata Steel.mp4";
import jnpa from "./videos/JNPA HDD work.mp4";
import earthing from "./videos/Earthing Work bullet train project.mp4";
import drilling from "./videos/Borewell Drilling-4.5,6.5.mp4";
import pump from "./videos/Pump Installation Work.mp4";
import water from "./videos/Water Borewell.mp4";

import { useMedia } from "./media";
export const videos = [
  [tata, "tata", "HDD at Tata Steel", "horizontal-directional-drilling"],
  [jnpa, "jnpa", "HDD at JNPA", "horizontal-directional-drilling"],
  [
    earthing,
    "earthing",
    "Bullet train project earthing",
    "earthing-bore-drilling",
  ],
  [drilling, "drilling", "Borewell drilling", "borewell-drilling"],
  [pump, "pump", "Pump installation", "borewell-flushing"],
  [water, "water", "Water borewell", "borewell-drilling"],
];

function ProjectClip({ src, poster, title }) {
  const player = useRef(null);
  const [muted, setMuted] = useState(true);

  return (
    <div className="video-frame">
      <video
        ref={player}
        src={src}
        poster={poster}
        aria-label={title}
        preload="none"
        muted
        controls
        playsInline
        onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
      />
      <button
        type="button"
        aria-label={(muted ? "Unmute " : "Mute ") + title}
        onClick={() => {
          const video = player.current;
          video.muted = !video.muted;
        }}
      >
        {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </button>
    </div>
  );
}

export function ProjectVideos() {
  const media = useMedia();
  const visible = videos.filter(([, key]) => !media("clip-" + key).length);
  const Heading = media("gallery").length ? "h2" : "h1";
  if (!visible.length)
    return media("gallery").length ? null : <h1 className="wrap">Gallery</h1>;
  function keepOneAudible(event) {
    if (event.target.muted) return;
    for (const clip of event.currentTarget.querySelectorAll("video")) {
      if (clip !== event.target) clip.muted = true;
    }
  }

  return (
    <section className="wrap video-section" aria-labelledby="video-title">
      <div className="tag">Gallery</div>
      <Heading id="video-title">Project videos</Heading>
      <div
        className="video-grid"
        onVolumeChange={keepOneAudible}
        onPlay={(event) => {
          for (const clip of event.currentTarget.querySelectorAll("video")) {
            if (clip !== event.target) clip.pause();
          }
        }}
      >
        {visible.map(([src, key, title, service]) => (
          <div key={key}>
            <ProjectClip
              src={src}
              title={title}
              poster={"/assets/video-" + key + ".jpg"}
            />
            <Link to={"/" + service}>{title}</Link>
          </div>
        ))}
      </div>
    </section>
  );
}
