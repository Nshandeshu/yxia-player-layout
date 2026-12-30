// SenPlayer Style v2 — matched to SenPlayer screenshot layout.
// Top-left: back / AirPlay / rotate / change source. Top-right: PiP / save frame / speed.
// Above seek bar (right): audio / subtitles / danmaku / settings.
// Bottom row: lock (left), transport centered, episodes (right). Thin seek bar, times at both ends.
export const name = "SenPlayer Style (仿 SenPlayer)";
export const author = "Community";
export const version = "4.0";

const look = {
  size: { top: 40, mid: 40, play: 44, skip: 40, lock: 38, list: 40 },
  color: { icons: null, played: "#ffffff", track: "#ffffff40" },
  time: [13, "medium"],
  seekBar: { thickness: 3, knob: 10 },
  margin: { top: 14, bottom: 14, horizontal: 22 },
  shade: { top: 110, bottom: 170 },
};

export default ({ player }) => {
  const compact = player.upright || player.inline;
  const size = compact ? { top: 34, mid: 34, play: 40, skip: 36, lock: 34, list: 34 } : look.size;
  const { color } = look;
  const icon = (part, side) => part.size(side).color(color.icons);

  const statusRow = HStack({ spacing: 12 },
    Status(),
    Spacer(),
    Title().font(15, "semibold"),
    Spacer(),
    TitleStatus(),
  );

  const topBar = compact ? HStack({ spacing: 4 },
    icon(Back(), size.top),
    icon(Rotate(), size.top),
    Spacer(),
    icon(Speed(), size.top),
    icon(FullScreen(), size.top),
  ) : HStack({ spacing: 6 },
    icon(Back(), size.top),
    icon(AirPlay(), size.top),
    icon(Rotate(), size.top),
    icon(ChangeSource(), size.top),
    Spacer(),
    icon(PictureInPicture(), size.top),
    icon(SaveFrame(), size.top),
    icon(Speed(), size.top),
  );

  const aboveBar = HStack({ spacing: 6 },
    Spacer(),
    icon(Audio(), size.mid),
    Subtitles().size(size.mid),
    icon(Danmaku(), size.mid),
    icon(Settings(), size.mid),
  ).hidesWhileScrubbing();

  const bar = SeekBar({ timeRow: true, track: color.track, ...look.seekBar })
    .font(...look.time).color(color.played);

  const transport = HStack({ spacing: compact ? 14 : 26 },
    icon(SkipBack(), size.skip),
    icon(PlayPause(), size.play).keepsPlace(),
    icon(SkipForward(), size.skip),
    icon(Next(), size.skip),
  ).hidesWhileScrubbing();

  const bottomRow = HStack({ spacing: 6 },
    icon(Lock(), size.lock),
    Spacer(),
    transport,
    Spacer(),
    icon(FullScreen(), size.list),
    ...(compact ? [] : [icon(Episodes({ names: false }), size.list)]),
  );

  const below = VStack({ spacing: 10 }, aboveBar, bar, bottomRow);

  return ZStack(
    Shade("top", look.shade.top),
    Shade("bottom", look.shade.bottom),
    ZStack(
      VStack({ spacing: 4 }, statusRow, topBar).topBar().align("topTrailing"),
      below.align("bottomTrailing"),
    ).padding(look.margin),
  );
};
