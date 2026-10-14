// Local cosmetic fork patch: a round character face beside a lane thread title.
//
// Lane threads are titled `<TAG> · <Character> · <role>`, e.g.
// "COS · Rimuru · Chief of staff (r3)". The second segment names a character
// whose picture lives in a personal local directory the server exposes at
// /api/lane-avatars (see apps/server/src/laneAvatars.ts). A title without that
// shape, or a name with no matching file, renders nothing at all, so every
// other thread keeps the stock sidebar. Self-contained on purpose: one import
// in Sidebar.tsx is the only thing upstream rebases have to carry.
import { useAtomValue } from "@effect/atom-react";
import { Atom } from "effect/reactivity";
import { useState } from "react";

import { environmentSession } from "../state/session";
import { primaryEnvironmentIdAtom } from "../state/primaryEnvironment";
import { cn } from "~/lib/utils";

const TITLE_SEPARATOR = " · ";

const laneAvatarBaseUrlAtom = Atom.make((get) => {
  const environmentId = get(primaryEnvironmentIdAtom);
  if (environmentId === null) return null;
  const connection = get(environmentSession.preparedConnectionValueAtom(environmentId));
  return connection._tag === "None" ? null : connection.value.httpBaseUrl;
});

// "Mjöllmile" and "Mjollmile" both have to find mjollmile.png, so decompose the
// accents away and keep only ASCII letters, digits and inner dashes.
export function laneAvatarSlug(title: string): string | null {
  const segments = title.split(TITLE_SEPARATOR);
  if (segments.length < 2) return null;
  const slug = segments[1]!
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return /^[a-z0-9][a-z0-9-]{0,63}$/.test(slug) ? slug : null;
}

export function LaneAvatar(props: { title: string; className?: string | undefined }) {
  const slug = laneAvatarSlug(props.title);
  const baseUrl = useAtomValue(laneAvatarBaseUrlAtom);
  // Missing files are the common case here, so the image stays hidden until it
  // decodes. An unmounted <img> would never load, and a visible one would flash
  // a broken-image box in every ordinary thread row.
  const [status, setStatus] = useState<"loading" | "loaded" | "missing">("loading");

  if (slug === null || baseUrl === null || status === "missing") return null;

  return (
    <img
      src={new URL(`/api/lane-avatars/${slug}.png`, baseUrl).toString()}
      alt=""
      aria-hidden
      draggable={false}
      onLoad={() => setStatus("loaded")}
      onError={() => setStatus("missing")}
      className={cn(
        "size-4 shrink-0 rounded-full object-cover",
        status === "loaded" ? null : "hidden",
        props.className,
      )}
    />
  );
}
