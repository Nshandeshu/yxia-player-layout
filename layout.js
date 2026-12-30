// Yingxia's standard player layout. Copy this file, change it, put it on a web address and add that address in
// Sources › Player Layouts. Everything here is explained in Docs/player-layouts.md.
//
// A part the video doesn't offer (Next on a film, Subtitles turned off in Settings) takes no room, so there is no
// need to check for it.

export const name = "我的布局";
export const author = "Nshandeshu";
export const version = "22";

// ---- How it looks. Change these first. ----

const look = {
  // The player's glass: true, false for none, or { style: "clear", tint: "#ff5a5f55", radius: 12 }.
  glass: {
    back: true, toolbar: true, middle: true, lists: true, choices: true, fullScreen: true, lock: true, saveFrame: true,
    time: true,              // true or false
  },
  // How large the buttons are, in points.
  size: {
    back: 44, toolbar: 46, play: 44, skip: 52, lists: 38, choices: 38, fullScreen: 38, lock: 44, saveFrame: 44,
    inlinePlay: 40, inlineSkip: 40,      // in a video's page
  },
  // null is the usual colour: white, and red for LIVE.
  color: { icons: null, title: null, played: "#ffffff", track: "#ffffff40", live: null },
  title: [17, "semibold"],
  time: [13, "medium"],
  seekBar: { thickness: 4, knob: 14 },   // knob: 0 shows it only while it is held
  // The badges (4K, HDR, HEVC…). null keeps what the viewer chose in Settings › Video Tag Style.
  badges: {
    size: null,              // their type in points; the usual one is 13
    look: null,              // "badges", "plain", "capsules" or "colors"
    tiles: null,             // false: no glass behind each
    show: null,              // for example ["resolution", "range", "codec"]
  },
  liveBadge: 12,
  logo: 1,                   // times its usual size
  margin: 16, inlineMargin: 8,
  landscapeBottomInset: 12,  // extra inset on each side; not video-boundary detection
  fullScreenButtonPitch: 48, // centre-to-centre target on the full-screen timeline
  gap: { toolbar: 0, lists: 0, middle: 20, rows: 8 },
  shade: { top: 150, bottom: 150, inlineTop: 70, inlineBottom: 80 },
};

// ---- Where everything goes. ----

export default ({ player }) => {
  const { inline, upright, bottom } = player;
  const { glass, size, color, gap } = look;
  const icon = (part, side) => part.size(side).color(color.icons);
  // Held upright, the buttons have a row of their own under the seek bar, except beside a live channel's badge.
  const ownRow = upright && !inline && bottom !== "live" && bottom !== "timeline";

  // ---- The top: Back, the title, and the buttons in one capsule ----

  const toolbar = audio => HStack({ spacing: gap.toolbar },
    !inline && upright ? TitleStatus() : Status(),
    [AirPlay(), inline && PictureSize(), PictureAspect(), Favorite(), PictureInPicture(), ChangeSource(),
      (inline || !upright) && SkipIntro(), audio && Audio(), Settings()]
      .filter(Boolean).map(part => icon(part, size.toolbar)),
  ).glass(glass.toolbar);
  const back = () => icon(Back(), size.back).glass(glass.back);

  const title = () => HStack({ spacing: 12 }, Title().font(...look.title).color(color.title), Spacer(), inline && TitleStatus());

  // One row when it fits. Else the title gets a row to itself; on the narrowest screens the buttons do, and Back
  // stands beside the title.
  const topRows = audio => inline
    ? HStack({ spacing: 0 }, back(), Spacer(), toolbar(audio))
    : ViewThatFits(
        HStack({ spacing: 12 }, back(), title().minWidth(160), toolbar(audio)),
        VStack({ spacing: 10, align: "trailing" }, HStack({ spacing: 12 }, back(), Spacer(), toolbar(audio)), title()),
        VStack({ spacing: 10, align: "trailing" }, HStack(Spacer(), toolbar(audio)), HStack({ spacing: 12 }, back(), title())),
      );

  // Too many buttons for the screen: Audio goes under them.
  const top = ViewThatFits(
    topRows(true),
    VStack({ spacing: 10, align: "trailing" }, topRows(false), icon(Audio(), size.toolbar).glass(glass.toolbar)),
  );

  // ---- The middle: play and skip, or the channel before and after ----

  const middle = HStack({ spacing: player.channelSteps ? (player.transport ? 28 : 60) : gap.middle },
    icon(SkipBack(), inline ? size.inlineSkip : size.skip).glass(glass.middle),
    icon(SkipForward(), inline ? size.inlineSkip : size.skip).glass(glass.middle),
  );

  // ---- The bottom: the seek bar and the buttons by it ----

  // Same symbol and point size as the native Episodes button; label is for VoiceOver only.
  const lists = names => HStack({ spacing: gap.lists },
    [Next(), Button(Icon("rectangle.stack").size(14 * size.lists / 36).color(color.icons).frame({ width: 44, height: size.lists }),
      () => player.episodes(), { label: "选集" }),
      Channels({ names }), Guide({ names }), BackToLive({ names })].map(part => icon(part, size.lists)),
  ).glass(glass.lists);
  const compactTimeline = bottom === "timeline" && !inline;
  const toolGap = compactTimeline ? look.fullScreenButtonPitch - (44 + size.choices) / 2 : gap.lists;
  const exitGap = compactTimeline ? look.fullScreenButtonPitch - (size.choices + size.fullScreen) / 2 : 0;
  // Hide the subtitle shortcut; this does not change subtitle playback settings.
  const choices = () => [
    HStack({ spacing: toolGap }, icon(Unmute(), size.choices), icon(Danmaku(), 44),
      inline && icon(PlayPause(), size.inlinePlay).glass(glass.middle).keepsPlace().opacity(0.95),
      icon(Rotate(), size.choices)).glass(glass.choices),
    compactTimeline ? icon(FullScreen(), size.fullScreen).glass(glass.fullScreen).padding({ left: exitGap })
      : icon(FullScreen(), size.fullScreen).glass(glass.fullScreen),
  ];
  const rowHeight = Math.max(size.lists, size.choices, size.fullScreen);

  // The time stands beside the bar (Settings › Playback): with the buttons elsewhere the bar needs one row only.
  const bar = SeekBar({ timeRow: !(player.timeBeside && ownRow), track: color.track, ...look.seekBar })
    .font(...look.time).color(color.played).glass(glass.time);
  // Play/pause floats above the time readout, centred over it.
  const play = () => icon(PlayPause(), inline ? size.inlinePlay : 44).glass(glass.middle).keepsPlace().opacity(0.95);
  const badges = Tags({ look: look.badges.look, show: look.badges.show }).size(look.badges.size);
  if (look.badges.tiles !== null) badges.glass(look.badges.tiles);
  const badgesBesidePlay = compactTimeline;
  const withPlay = content => {
    if (inline) return content;
    const button = play().padding({ left: bottom === "timeline" ? 23 : 0 });
    const playRow = badgesBesidePlay
      ? HStack({ spacing: 0, align: "center" }, button, Spacer(), badges.hidesWhileScrubbing())
      : button;
    // Both full-screen orientations: Play and video tags below the native seek bar.
    if (compactTimeline) return VStack({ spacing: 4 }, content, playRow);
    return ZStack({ align: "bottomLeading" }, content,
      playRow.padding({ bottom: compactTimeline ? 56 : 72 }));
  };

  // In each, the names go when the row is too narrow for them.
  let controls;
  if (ownRow) {
    // The lists at the row's start, the rest at its end. The row keeps its place with nothing in it.
    const row = ViewThatFits(
      HStack({ spacing: gap.rows }, lists(true), Spacer(), choices()),
      ZStack(lists(false).align("leading"), HStack({ spacing: gap.rows }, choices()).align("trailing")),
    ).hidesWhileScrubbing();
    controls = VStack({ spacing: gap.rows }, withPlay(bar), ReplayBar(), Rectangle().fill("clear").height(rowHeight).overlay(row));
  } else if (bottom === "replay") {
    const row = names => HStack({ spacing: gap.rows, align: "bottom" },
      ReplayBar(), HStack({ spacing: gap.rows }, lists(names), choices()).hidesWhileScrubbing());
    controls = ViewThatFits(row(true), row(false));
  } else {
    // In the seek bar's own row, over the bar; or beside a live channel's badge.
    const row = names => HStack({ spacing: compactTimeline ? 0 : gap.rows }, LiveBadge().size(look.liveBadge).color(color.live), Spacer(),
      compactTimeline ? lists(names).padding({ right: look.fullScreenButtonPitch - 44 }) : lists(names), choices());
    const buttons = ViewThatFits(row(true), row(false)).height(rowHeight).hidesWhileScrubbing();
    // Keep the native time readout: timeRow:false changes height, not its visibility.
    // Anchor buttons to that row in both full-screen orientations.
    controls = bottom === "timeline"
      ? withPlay(ZStack({ align: "top" }, bar, buttons))
      : ZStack({ align: "top" }, withPlay(bar), buttons);
  }

  const below = VStack({ spacing: 2 },
    HStack({ spacing: 0, align: "bottom" }, Logo().scale(look.logo), Spacer(), !badgesBesidePlay && badges).hidesWhileScrubbing(),
    compactTimeline && !upright
      ? controls.padding({ left: look.landscapeBottomInset, right: look.landscapeBottomInset })
      : controls,
  );

  // ---- All of it ----

  const lockSide = player.lockOnRight ? "trailing" : "leading", otherSide = player.lockOnRight ? "leading" : "trailing";
  return ZStack(
    Shade("top", inline ? look.shade.inlineTop : look.shade.top),
    Shade("bottom", inline ? look.shade.inlineBottom : look.shade.bottom),
    ZStack(
      top.topBar().align("topTrailing"),
      below.align("bottomTrailing"),
    ).padding(inline ? look.inlineMargin : look.margin),
    middle.hidesWhileScrubbing(),
    icon(Lock(), size.lock).glass(glass.lock).padding({ horizontal: look.margin }).align(lockSide),
    icon(SaveFrame(), size.saveFrame).glass(glass.saveFrame).padding({ horizontal: look.margin }).align(otherSide),
  );
};
