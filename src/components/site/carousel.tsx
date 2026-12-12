"use client";
import { useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "./icon";

export function Carousel({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode[];
}) {
  const track = useRef<HTMLDivElement>(null);
  const id = useId();
  const [position, setPosition] = useState({
    start: true,
    end: children.length <= 1,
  });
  function update() {
    const el = track.current;
    if (el)
      setPosition({
        start: el.scrollLeft < 4,
        end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
      });
  }
  function move(direction: number) {
    const el = track.current;
    if (el)
      el.scrollBy({
        left: el.clientWidth * 0.85 * direction,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  }
  return (
    <section className="feature-band carousel-band">
      <div className="band-intro">
        <span className="eyebrow">A closer look</span>
        <h2>{title}</h2>
        <p>{description}</p>
        <div className="carousel-controls">
          <button
            aria-label={`Previous ${title.toLowerCase()}`}
            aria-controls={id}
            disabled={position.start}
            onClick={() => move(-1)}
          >
            <Icon name="chevron" className="flip" />
          </button>
          <button
            aria-label={`Next ${title.toLowerCase()}`}
            aria-controls={id}
            disabled={position.end}
            onClick={() => move(1)}
          >
            <Icon name="chevron" />
          </button>
        </div>
      </div>
      <div
        id={id}
        ref={track}
        className="carousel-track"
        onScroll={update}
        role="region"
        aria-label={title}
        tabIndex={0}
      >
        {children.map((child, index) => (
          <div className="carousel-slide" key={index}>
            {child}
          </div>
        ))}
      </div>
    </section>
  );
}
