"use client";
import { useEffect, useState } from "react";
import { Btn, Icon } from "./Btn";
import { fetchLatestFolder, fileUrl, formatBytes, type DatedFolder } from "@/lib/latest-folder";

/**
 * The newest dated folder in the repository, offered as one ZIP at the top of
 * the page. It stays hidden when the tree cannot be read (offline copies), so
 * the library itself never depends on it.
 */
export function LatestFolder({ onNote, compact = false }: { onNote: (message: string) => void; compact?: boolean }) {
  const [folder, setFolder] = useState<DatedFolder | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);

  useEffect(() => {
    let alive = true;
    fetchLatestFolder().then((found) => { if (alive) setFolder(found); });
    return () => { alive = false; };
  }, []);

  const save = async () => {
    if (!folder || busy) return;
    setBusy(true);
    setDone(0);
    try {
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      const target = zip.folder(folder.name);
      if (!target) throw new Error("Missing folder");
      let next = 0;
      let packed = 0;
      let failed = false;
      const worker = async () => {
        while (!failed && next < folder.files.length) {
          const file = folder.files[next++];
          const response = await fetch(fileUrl(file.path));
          if (!response.ok) throw new Error(`Could not fetch ${file.relativePath} (HTTP ${response.status}).`);
          const bytes = await response.arrayBuffer();
          if (failed) return;
          target.file(file.relativePath, bytes);
          setDone(++packed);
        }
      };
      try {
        await Promise.all(Array.from({ length: 4 }, worker));
      } catch (error) {
        failed = true;
        throw error;
      }
      const url = URL.createObjectURL(await zip.generateAsync({ type: "blob", compression: "STORE", streamFiles: true }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `${folder.name}.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      onNote(`ZIP ready · ${folder.files.length} files from ${folder.fullLabel}`);
    } catch {
      onNote("That folder ZIP could not be completed. Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  if (!folder) return null;
  return (
    <Btn size={compact ? "sm" : "lg"} className="latest-folder" disabled={busy} onClick={save}
      title={`Download every file in "${folder.name}" (${folder.images} images, ${formatBytes(folder.bytes)})`}>
      <Icon name="download" />
      {busy ? `Packing ${done}/${folder.files.length}`
        : compact ? <>Download <span className="wide-only">latest folder (</span>{folder.label}<span className="wide-only">)</span></>
          : `Download latest folder (${folder.label})`}
    </Btn>
  );
}
