// SenPlayer Style — bottom controls arranged from the supplied reference screenshot.
// Top-right: settings replaces speed. Audio / subtitles / danmaku share the native time row.
// Bottom row: video information (left), transport centred, rotate / episodes (right).
export const name = "SenPlayer Style (仿 SenPlayer)";
export const author = "Community";
export const version = "5.2";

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
    Spacer(),
    icon(Settings(), size.top),
    icon(FullScreen(), size.top),
  ) : HStack({ spacing: 6 },
    icon(Back(), size.top),
    icon(AirPlay(), size.top),
    icon(ChangeSource(), size.top),
    Spacer(),
    icon(PictureInPicture(), size.top),
    icon(SaveFrame(), size.top),
    icon(Settings(), size.top),
    icon(FullScreen(), size.top),
  );

  const videoInfo = Tags({
    look: "plain",
    show: compact ? ["resolution", "frameRate", "bitrate"]
      : ["decoding", "codec", "resolution", "frameRate", "bitrate"],
  }).size(compact ? 11 : 13).glass(false);
  const tools = HStack({ spacing: compact ? 8 : 16 },
    icon(Audio(), size.mid).glass(false),
    icon(Subtitles(), size.mid).glass(false),
    icon(Danmaku(), size.mid).glass(false),
  );

  const bar = SeekBar({ timeRow: true, track: color.track, ...look.seekBar })
    .font(...look.time).color(color.played).glass(false);
  // Native timeRow is 36 pt; centre these buttons on the same line as its time labels.
  const timeline = ZStack({ align: "top" }, bar,
    HStack({ spacing: 0 }, Spacer(), tools).height(36).hidesWhileScrubbing(),
  );

  const symbolButton = (symbol, action, label, side = size.skip) => Button(
    Icon(symbol).size(compact ? 22 : 26).color(color.icons).frame({ width: side, height: side }),
    action, { label },
  );
  const transport = HStack({ spacing: player.inline ? 18 : player.upright ? 30 : 26 },
    symbolButton("backward.end.fill", () => player.previous(), "上一集"),
    icon(PlayPause(), size.play).glass(false).keepsPlace(),
    symbolButton("forward.end.fill", () => player.next(), "下一集"),
  ).hidesWhileScrubbing();

  // Separate overlay: the transport stays at the screen's centre regardless of side-button widths.
  const bottomRow = ZStack(
    HStack({ spacing: 0 },
      videoInfo, Spacer(),
      icon(Rotate(), size.list).glass(false),
      symbolButton("list.bullet", () => player.episodes(), "选集", size.list),
    ),
    transport,
  );

  const below = VStack({ spacing: player.upright && !player.inline ? 16 : 10 }, timeline, bottomRow);

  return ZStack(
    Shade("top", look.shade.top),
    Shade("bottom", look.shade.bottom),
    ZStack(
      VStack({ spacing: 4 }, statusRow, topBar).topBar().align("topTrailing"),
      below.align("bottomTrailing"),
    ).padding({ ...look.margin, bottom: player.upright && !player.inline ? 30 : look.margin.bottom }),
  );
};
