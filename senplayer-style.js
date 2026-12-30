// SenPlayer Style — bottom controls arranged from the supplied reference screenshot.
// Audio / rotate / danmaku share the time row; bottom: video information and next / episodes.
// No previous, play/pause or subtitle shortcut; subtitle playback is unchanged.
export const name = "SenPlayer Style (仿 SenPlayer)";
export const author = "Community";
export const version = "5.8";

const look = {
  size: { back: 44, top: 46, rotate: 38, danmaku: 44, inlinePlay: 40, fullScreen: 38, list: 38, symbol: 18 },
  color: { icons: null, played: "#ffffff", track: "#ffffff40" },
  time: [13, "medium"],
  seekBar: { thickness: 4, knob: 14 },
  margin: { top: 14, bottom: 14, horizontal: 22 },
  shade: { top: 110, bottom: 170 },
};

export default ({ player }) => {
  const compact = player.upright || player.inline;
  const { color, size } = look;
  const icon = (part, side) => part.size(side).color(color.icons);

  // Page playback has its own compact layout, separate from both full-screen orientations.
  if (player.inline) {
    const top = HStack({ spacing: 8 },
      icon(Back(), size.back).glass(false), Spacer(),
      icon(PictureInPicture(), size.top).glass(false),
      icon(Settings(), size.top).glass(false),
    ).topBar();
    const bar = SeekBar({ timeRow: true, track: color.track, ...look.seekBar })
      .font(...look.time).color(color.played).glass(false);
    const next = Button(
      Icon("list.bullet.play").size(size.symbol).color(color.icons).frame({ width: size.list, height: size.list }),
      () => player.next(), { label: "下一集" },
    );
    const buttons = HStack({ spacing: 10 }, next,
      icon(PlayPause(), size.inlinePlay).glass(false), icon(FullScreen(), size.fullScreen).glass(false),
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
    Spacer(),
    Title().font(15, "semibold"),
    Spacer(),
    TitleStatus(),
  );

  const topBar = HStack({ spacing: compact ? 10 : 16 },
    icon(Back(), size.back).glass(false),
    Spacer(),
    Status(),
    icon(PictureInPicture(), size.top).glass(false),
    icon(Settings(), size.top).glass(false),
  );

  const videoInfo = Tags({
    look: "plain",
    show: compact ? ["resolution", "frameRate", "bitrate"]
      : ["decoding", "codec", "resolution", "frameRate", "bitrate"],
  }).size(compact ? 11 : 13).glass(false);
  const tools = HStack({ spacing: compact ? 8 : 16 },
    icon(Audio(), size.top).glass(false),
    icon(Rotate(), size.rotate).glass(false),
    icon(Danmaku(), size.danmaku).glass(false),
  );

  const bar = SeekBar({ timeRow: true, track: color.track, ...look.seekBar })
    .font(...look.time).color(color.played).glass(false);
  // Native timeRow is 36 pt; centre these buttons on the same line as its time labels.
  const timeline = ZStack({ align: "top" }, bar,
    HStack({ spacing: 0 }, Spacer(), tools).height(36).hidesWhileScrubbing(),
  );

  const symbolButton = (symbol, action, label) => Button(
    Icon(symbol).size(size.symbol).color(color.icons).frame({ width: size.list, height: size.list }),
    action, { label },
  );
  const bottomRow = HStack({ spacing: 0 },
    videoInfo, Spacer(),
    HStack({ spacing: compact ? 10 : 14 },
      symbolButton("forward.end.fill", () => player.next(), "下一集"),
      symbolButton("list.bullet", () => player.episodes(), "选集"),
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
