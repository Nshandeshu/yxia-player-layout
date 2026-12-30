// SenPlayer Style — bottom controls arranged from the supplied reference screenshot.
// Audio / rotate / danmaku share the time row; bottom: video information and next / episodes.
// No previous, play/pause or subtitle shortcut; subtitle playback is unchanged.
export const name = "SenPlayer Style (仿 SenPlayer)";
export const author = "Community";
export const version = "5.6";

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

  // Page playback has its own compact layout, separate from both full-screen orientations.
  if (player.inline) {
    const top = HStack({ spacing: 8 },
      icon(Back(), size.top).glass(false), Spacer(),
      icon(PictureInPicture(), size.top).glass(false),
      icon(Settings(), size.top).glass(false),
    ).topBar();
    const bar = SeekBar({ timeRow: true, track: color.track, ...look.seekBar })
      .font(...look.time).color(color.played).glass(false);
    const next = Button(
      Icon("list.bullet.play").size(18).color(color.icons).frame({ width: 34, height: 34 }),
      () => player.next(), { label: "下一集" },
    );
    const buttons = HStack({ spacing: 10 }, next,
      icon(PlayPause(), 34).glass(false), icon(FullScreen(), 34).glass(false),
    );
    const timeline = ZStack({ align: "top" }, bar,
      HStack({ spacing: 0 }, Spacer(), buttons).height(36).hidesWhileScrubbing(),
    );
    return ZStack(
      Shade("top", 70), Shade("bottom", 100),
      ZStack(top.align("topTrailing"), timeline.align("bottomTrailing"))
        .padding({ top: 8, bottom: 8, horizontal: 12 }),
    );
  }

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
    icon(FullScreen(), size.top),
    icon(Settings(), size.top),
  ) : HStack({ spacing: 6 },
    icon(Back(), size.top),
    icon(AirPlay(), size.top),
    icon(ChangeSource(), size.top),
    Spacer(),
    icon(PictureInPicture(), size.top),
    icon(SaveFrame(), size.top),
    icon(FullScreen(), size.top),
    icon(Settings(), size.top),
  );

  const videoInfo = Tags({
    look: "plain",
    show: compact ? ["resolution", "frameRate", "bitrate"]
      : ["decoding", "codec", "resolution", "frameRate", "bitrate"],
  }).size(compact ? 11 : 13).glass(false);
  const tools = HStack({ spacing: compact ? 8 : 16 },
    icon(Audio(), size.mid).glass(false),
    icon(Rotate(), size.mid).glass(false),
    icon(Danmaku(), size.mid).glass(false),
  );

  const bar = SeekBar({ timeRow: true, track: color.track, ...look.seekBar })
    .font(...look.time).color(color.played).glass(false);
  // Native timeRow is 36 pt; centre these buttons on the same line as its time labels.
  const timeline = ZStack({ align: "top" }, bar,
    HStack({ spacing: 0 }, Spacer(), tools).height(36).hidesWhileScrubbing(),
  );

  const symbolButton = (symbol, action, label, side = size.skip) => Button(
    Icon(symbol).size(compact ? 18 : 20).color(color.icons).frame({ width: side, height: side }),
    action, { label },
  );
  const bottomRow = HStack({ spacing: 0 },
    videoInfo, Spacer(),
    HStack({ spacing: compact ? 10 : 14 },
      symbolButton("forward.end.fill", () => player.next(), "下一集", size.list),
      symbolButton("list.bullet", () => player.episodes(), "选集", size.list),
    ),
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
