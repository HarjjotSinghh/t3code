// Local cosmetic fork patch: serves small square PNGs for lane "characters".
//
// A lane thread is titled `<TAG> · <Character> · <role>`, and the sidebar shows
// the character's face next to the title. The images are personal local files
// (never part of this repository), so the route reads them from a directory
// outside the checkout and simply 404s when it is absent. Nothing else in the
// server depends on this module, which keeps upstream rebases trivial: the
// whole feature is this file, one layer entry in server.ts, and the web
// component that calls it.
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Option from "effect/Option";
import * as Path from "effect/Path";
import { HttpRouter, HttpServerRequest, HttpServerResponse } from "effect/http";

export const LANE_AVATAR_ROUTE_PREFIX = "/api/lane-avatars";

// `.agents` is where the personal chief-of-staff files live. T3CODE_LANE_AVATARS_DIR
// overrides it for a different machine or a test fixture.
const laneAvatarsDir = Effect.fn("laneAvatarsDir")(function* () {
  const override = process.env.T3CODE_LANE_AVATARS_DIR;
  if (override && override.length > 0) return override;
  const home = process.env.HOME;
  if (!home) return null;
  const path = yield* Path.Path;
  return path.join(home, ".agents", "cos", "avatars");
});

// One flat directory of `<slug>.png` files. The slug comes from a thread title,
// so it is rejected unless it is plain lowercase ASCII: no separators, no dots,
// nothing that could climb out of the directory.
const isSafeSlug = (slug: string) => /^[a-z0-9][a-z0-9-]{0,63}$/.test(slug);

export const layerLaneAvatarRoute = HttpRouter.add(
  "GET",
  `${LANE_AVATAR_ROUTE_PREFIX}/*`,
  Effect.gen(function* () {
    const request = yield* HttpServerRequest.HttpServerRequest;
    const url = HttpServerRequest.toURL(request);
    if (Option.isNone(url)) {
      return HttpServerResponse.text("Bad Request", { status: 400 });
    }

    const fileName = decodeURIComponent(
      url.value.pathname.slice(`${LANE_AVATAR_ROUTE_PREFIX}/`.length),
    );
    if (!fileName.endsWith(".png")) {
      return HttpServerResponse.text("Not Found", { status: 404 });
    }
    const slug = fileName.slice(0, -".png".length);
    if (!isSafeSlug(slug)) {
      return HttpServerResponse.text("Not Found", { status: 404 });
    }

    const dir = yield* laneAvatarsDir();
    if (dir === null) {
      return HttpServerResponse.text("Not Found", { status: 404 });
    }

    const path = yield* Path.Path;
    const fs = yield* FileSystem.FileSystem;
    const bytes = yield* fs.readFile(path.join(dir, `${slug}.png`)).pipe(Effect.option);
    if (Option.isNone(bytes)) {
      return HttpServerResponse.text("Not Found", { status: 404 });
    }

    return HttpServerResponse.uint8Array(bytes.value, {
      contentType: "image/png",
      headers: {
        "cache-control": "private, max-age=3600",
        "x-content-type-options": "nosniff",
      },
    });
  }),
);
