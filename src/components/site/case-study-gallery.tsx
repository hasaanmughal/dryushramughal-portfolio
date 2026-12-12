"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import type { CaseStudy } from "../../features/content/case-studies";
import styles from "../../app/(public)/case-studies/case-studies.module.css";

export function CaseStudyGallery({ study }: { study: CaseStudy }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(0);
  function move(direction: number) {
    setActive(
      (current) =>
        (current + direction + study.images.length) % study.images.length,
    );
  }
  return (
    <>
      <ul className={styles.gallery}>
        {study.images.map((src, index) => (
          <li key={src}>
            <button
              className={styles.thumbnail}
              aria-label={`View ${study.title}, photo ${index + 1}`}
              onClick={() => {
                setActive(index);
                dialog.current?.showModal();
              }}
            >
              <Image
                src={src}
                alt={`${study.title}, photo ${index + 1}`}
                width={480}
                height={360}
                unoptimized
              />
              <span>
                Photo {index + 1} <span aria-hidden="true">↗</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className={styles.viewer}
        aria-label={`${study.title} photo viewer`}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            move(event.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        <div className={styles.viewerInner}>
          <div className={styles.viewerToolbar}>
            <p aria-live="polite">
              {study.title} · Photo {active + 1} of {study.images.length}
            </p>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              autoFocus
            >
              Close
            </button>
          </div>
          <Image
            className={styles.fullImage}
            src={study.images[active]}
            alt={`${study.title}, photo ${active + 1}`}
            width={1200}
            height={900}
            unoptimized
          />
          <div className={styles.viewerNavigation}>
            <button type="button" onClick={() => move(-1)}>
              Previous photo
            </button>
            <button type="button" onClick={() => move(1)}>
              Next photo
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
