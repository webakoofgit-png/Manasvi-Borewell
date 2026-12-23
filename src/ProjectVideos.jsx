import { Link } from "react-router-dom";
import tata from "./videos/HDD work Tata Steel.mp4";
import jnpa from "./videos/JNPA HDD work.mp4";
import earthing from "./videos/Earthing Work bullet train project.mp4";
import drilling from "./videos/Borewell Drilling-4.5,6.5.mp4";
import pump from "./videos/Pump Installation Work.mp4";
import water from "./videos/Water Borewell.mp4";

const videos = [
  [
    tata,
    "tata",
    "HDD at Tata Steel",
    "0:35",
    "horizontal-directional-drilling",
  ],
  [jnpa, "jnpa", "HDD at JNPA", "0:29", "horizontal-directional-drilling"],
  [
    earthing,
    "earthing",
    "Bullet train project earthing",
    "0:37",
    "earthing-bore-drilling",
  ],
  [drilling, "drilling", "Borewell drilling", "0:56", "borewell-drilling"],
  [pump, "pump", "Pump installation", "0:49", "borewell-flushing"],
  [water, "water", "Water borewell", "0:33", "borewell-drilling"],
];

export function ProjectVideos() {
  function pauseOthers(event) {
    for (const player of event.currentTarget.querySelectorAll("video")) {
      if (player !== event.target) player.pause();
    }
  }

  return (
    <section className="wrap video-section" aria-labelledby="video-title">
      <div className="tag">Gallery</div>
      <h1 id="video-title">Project videos</h1>
      <div className="video-grid" onPlay={pauseOthers}>
        {videos.map(([src, key, title, duration, service]) => (
          <div key={key}>
            <div className="video-frame">
              <video
                src={src}
                aria-label={title}
                playsInline
                preload="none"
                poster={"/assets/video-" + key + ".jpg"}
                controls
              />
            </div>
            <Link to={"/" + service}>{title}</Link>
            <small>{duration}</small>
          </div>
        ))}
      </div>
    </section>
  );
}
