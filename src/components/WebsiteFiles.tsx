"use client";
import { useEffect, useRef } from "react";
import { Btn, BtnLink, Icon } from "./Btn";
import type { Releases } from "@/lib/types";

const megabytes = (n: number) => `${(n / 1_000_000).toFixed(1)} MB`;

/** This dialog only exists in previews with explicitly packaged releases. */
export function WebsiteFiles({ releases, count }: { releases: Releases; count: number }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const open = () => {
      if (location.hash === "#downloads" && !dialog.open) dialog.showModal();
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  return (
    <>
      <Btn variant="plate" size="lg" className="site-download" aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        <Icon name="download" />Website files
      </Btn>
      <dialog ref={ref} className="distribution" aria-labelledby="distribution-title"
        onClose={() => { if (location.hash === "#downloads") history.replaceState(null, "", location.pathname + location.search); }}
        onClick={(e) => { if (e.currentTarget === e.target) ref.current?.close(); }}>
        <div className="file-sheet">
          <Btn variant="plate" size="sm" className="round dismiss" aria-label="Close website files" onClick={() => ref.current?.close()}><Icon name="close" /></Btn>
          <h2 id="distribution-title">Website files</h2>
          <p>Choose a download for the {count}-cover library.</p>
          <div className="edition">
            <h3><Icon name="book" />Ready to publish</h3>
            <p>Unzip and open <strong>index.html</strong>. Keep the <strong>web</strong> folder beside it for offline playback, including the intro and covers.</p>
            <BtnLink href="/downloads/book-storage-website.zip" download="book-storage-website.zip"><Icon name="download" />Website ZIP <small>{megabytes(releases.website)}</small></BtnLink>
          </div>
          <div className="edition">
            <h3><Icon name="code" />Complete project</h3>
            <p>Next.js source, original covers, 3D film production files, the earlier site and a setup guide. <a className="inventory-link" href="/downloads/PROJECT-FILES.txt" download="PROJECT-FILES.txt">Download file list</a></p>
            <BtnLink variant="plate" href="/downloads/book-storage-complete.zip" download="book-storage-complete.zip"><Icon name="download" />Project ZIP <small>{megabytes(releases.complete)}</small></BtnLink>
          </div>
          {releases.github && <div className="edition">
            <h3><Icon name="cube" />GitHub + Vercel</h3>
            <p>App source and both intro films. Vercel restores and verifies the covers at build time. Requires internet.</p>
            <BtnLink variant="plate" href="/downloads/book-storage-github.zip" download="book-storage-github.zip"><Icon name="download" />GitHub ZIP <small>{megabytes(releases.github)}</small></BtnLink>
          </div>}
          {process.env.NEXT_PUBLIC_BOOK_FILM !== "off" && <div className="edition-films">
            <span>Intro MP4</span>
            <a href="/splash/wide.mp4" download="book-storage-landscape.mp4"><Icon name="download" />Landscape</a>
            <a href="/splash/portrait.mp4" download="book-storage-portrait.mp4"><Icon name="download" />Portrait</a>
          </div>}
        </div>
      </dialog>
    </>
  );
}
