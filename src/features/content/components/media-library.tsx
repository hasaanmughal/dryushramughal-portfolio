"use client";
import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
type Asset = { name: string; url: string };
export function MediaLibrary() {
  const [items, setItems] = useState<Asset[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState("");
  useEffect(() => {
    let current = true;
    void (async () => {
      try {
        const response = await fetch(`/api/v1/admin/media?page=${page}`, {
          cache: "no-store",
        });
        const result = await response.json();
        if (!current) return;
        if (!response.ok) {
          setMessage(result.error?.message ?? "Unable to load images.");
          return;
        }
        setItems(result.data.items);
        setHasMore(result.data.hasMore);
      } catch {
        if (current)
          setMessage("The image library is temporarily unavailable.");
      } finally {
        if (current) setBusy(false);
      }
    })();
    return () => {
      current = false;
    };
  }, [page, revision]);
  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const element = event.currentTarget,
      form = new FormData(element);
    const file = form.get("file");
    if (
      !(file instanceof File) ||
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size === 0 ||
      file.size > 5 * 1024 * 1024
    ) {
      setMessage("Choose a JPEG, PNG or WebP image between 1 byte and 5 MiB.");
      document.getElementById("image-file")?.focus();
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/v1/admin/media", {
        method: "POST",
        body: form,
      });
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.error?.message ?? "Unable to upload image.");
        return;
      }
      element.reset();
      setMessage(
        "Public image uploaded. You can select it in the doctor profile.",
      );
      setRevision((value) => value + 1);
    } catch {
      setMessage("Unable to upload image. Try again.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(asset: Asset) {
    if (
      busy ||
      !window.confirm(
        "Delete this public image? Existing external copies may remain outside this website.",
      )
    )
      return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/v1/admin/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: asset.name }),
      });
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.error?.message ?? "Unable to delete image.");
        return;
      }
      setRevision((value) => value + 1);
      setMessage("Image deleted.");
    } catch {
      setMessage("Unable to delete image. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <p>
        Uploaded images are public immediately, including while the profile is a
        draft. Upload prepared professional images only; patient images and
        documents are not allowed.
      </p>
      <p role="status" aria-live="polite">
        {message || (busy ? "Loading…" : "")}
      </p>
      <form onSubmit={upload}>
        <p>
          <label htmlFor="image-file">
            JPEG, PNG or WebP image (maximum 5 MiB)
          </label>
          <br />
          <input
            type="file"
            id="image-file"
            name="file"
            accept="image/jpeg,image/png,image/webp"
            aria-describedby="image-guidance"
            required
          />
        </p>
        <p id="image-guidance">
          Images become public immediately. Prepare images without private
          metadata before uploading.
        </p>
        <p>
          <label>
            <input
              name="publicProfessionalAsset"
              type="checkbox"
              value="true"
              required
            />{" "}
            I approve this image for public professional use.
          </label>
        </p>
        <button type="submit" disabled={busy}>
          Upload public image
        </button>
      </form>
      {!busy && items.length === 0 && (
        <p className="notice">
          Your image library is empty. Upload an approved professional image to
          get started.
        </p>
      )}
      <ul className="media-grid">
        {items.map((asset, index) => (
          <li key={asset.name}>
            <p>Public image {page * 50 + index + 1}</p>
            <Image
              src={asset.url}
              alt={`Public professional image ${page * 50 + index + 1}`}
              width={160}
              height={160}
              unoptimized
            />
            <p>
              <a href={asset.url} rel="noreferrer" target="_blank">
                Open image
              </a>{" "}
              <button disabled={busy} onClick={() => void remove(asset)}>
                Delete image
              </button>
            </p>
          </li>
        ))}
      </ul>
      <p>
        <button
          disabled={busy || page === 0}
          onClick={() => {
            setBusy(true);
            setPage((value) => value - 1);
          }}
        >
          Previous
        </button>{" "}
        Page {page + 1}{" "}
        <button
          disabled={busy || !hasMore}
          onClick={() => {
            setBusy(true);
            setPage((value) => value + 1);
          }}
        >
          Next
        </button>
      </p>
    </>
  );
}
