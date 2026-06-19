import { useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  HiPlay,
  HiPause,
  HiBackward,
  HiForward,
  HiSpeakerWave,
  HiSpeakerXMark,
  HiArrowsPointingOut,
  HiArrowsPointingIn,
  HiChevronDown,
  HiHeart,
  HiOutlineHeart,
  HiXMark,
} from "react-icons/hi2";
import { usePlayer } from "../hooks/usePlayer";
import { useLibrary } from "../hooks/useLibrary";
import { useYouTubePlayer } from "../hooks/useYouTubePlayer";
import { formatTime } from "../utils/formatters";
import AudioVisualizer from "./AudioVisualizer";

const YT_CONTAINER_ID = "wavesync-yt-player";

/**
 * Full-screen / expanded player view. Hosts the actual YouTube IFrame.
 *
 * IMPORTANT: the iframe host node (#wavesync-yt-player) must remain
 * mounted in the DOM for the entire playback session — from the first
 * "play" action until the player is explicitly closed — so that audio
 * keeps playing uninterrupted while the user expands or minimizes the
 * branded UI on top of it. We achieve this by always rendering this
 * component (driven by `isPlayerOpen`) and visually hiding it off-screen
 * when minimized, rather than unmounting it via conditional rendering.
 */
function Player() {
  useYouTubePlayer(YT_CONTAINER_ID);

  const {
    currentVideo,
    isPlaying,
    togglePlay,
    playNext,
    playPrevious,
    progress,
    duration,
    seekTo,
    volume,
    muted,
    changeVolume,
    toggleMute,
    isExpanded,
    isPlayerOpen,
    minimizePlayer,
    closePlayer,
    queue,
  } = usePlayer();
  const { isFavorite, toggleFavorite } = useLibrary();

  const containerRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSeeking, setIsSeeking] = useState(false);
  const [seekPreview, setSeekPreview] = useState(0);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;

    if (!document.fullscreenElement) {
      el.requestFullscreen?.()
        .then(() => setIsFullscreen(true))
        .catch(() => {});
    } else {
      document
        .exitFullscreen?.()
        .then(() => setIsFullscreen(false))
        .catch(() => {});
    }
  }, []);

  const favorited = currentVideo ? isFavorite(currentVideo.id) : false;
  const displayProgress = isSeeking ? seekPreview : progress;
  const progressPercent = duration > 0 ? (displayProgress / duration) * 100 : 0;
  const showExpandedUI = isPlayerOpen && isExpanded;

  return (
    <motion.div
      initial={false}
      animate={{ opacity: showExpandedUI ? 1 : 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={
        showExpandedUI
          ? "fixed inset-0 z-50 flex flex-col bg-base-950"
          : "pointer-events-none fixed -left-[9999px] -top-[9999px] h-px w-px overflow-hidden"
      }
      aria-hidden={!showExpandedUI}
    >
      {showExpandedUI && currentVideo && (
        <div className="absolute inset-0 overflow-hidden">
          {currentVideo.thumbnail && (
            <img
              src={currentVideo.thumbnail}
              alt=""
              className="h-full w-full scale-110 object-cover opacity-20 blur-3xl"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-base-950/60 via-base-950/85 to-base-950" />
        </div>
      )}

      {showExpandedUI && (
        <div className="relative flex items-center justify-between px-4 py-4 sm:px-6">
          <button
            type="button"
            onClick={minimizePlayer}
            className="flex items-center gap-2 rounded-full p-2 text-white/60 transition-colors hover:bg-white/8 hover:text-white"
            aria-label="Minimize player"
          >
            <HiChevronDown className="h-6 w-6" />
          </button>
          <p className="font-display text-sm font-semibold text-white/70">
            Now Playing
          </p>
          <button
            type="button"
            onClick={closePlayer}
            className="flex items-center gap-2 rounded-full p-2 text-white/60 transition-colors hover:bg-white/8 hover:text-white"
            aria-label="Close player"
          >
            <HiXMark className="h-5 w-5" />
          </button>
        </div>
      )}

      <div
        className={
          showExpandedUI
            ? "relative flex flex-1 flex-col items-center justify-center gap-6 overflow-y-auto px-4 pb-6 sm:px-8"
            : "h-px w-px overflow-hidden"
        }
      >
        {/* This node must always exist in the DOM (even before any video
            has ever played) so the YouTube IFrame API has a stable target
            to attach to on first mount. */}
        <div
          ref={containerRef}
          className={
            showExpandedUI
              ? "relative aspect-video w-full max-w-3xl overflow-hidden rounded-2xl bg-black shadow-glass"
              : "h-px w-px overflow-hidden"
          }
        >
          <div id={YT_CONTAINER_ID} className="h-full w-full" />
        </div>

        {showExpandedUI && currentVideo && (
          <div className="flex w-full max-w-3xl flex-col items-center gap-4 text-center">
            <div className="flex items-center gap-3">
              <AudioVisualizer isPlaying={isPlaying} size="lg" />
            </div>

            <div className="max-w-xl">
              <h2 className="line-clamp-2 font-display text-xl font-bold text-white sm:text-2xl">
                {currentVideo.title}
              </h2>
              <p className="mt-1 text-sm text-white/50">
                {currentVideo.channelTitle}
              </p>
            </div>

            {/* Seek bar */}
            <div className="flex w-full items-center gap-3">
              <span className="w-10 shrink-0 text-right text-xs text-white/40">
                {formatTime(displayProgress)}
              </span>
              <input
                type="range"
                min={0}
                max={duration || 0}
                step={0.1}
                value={displayProgress}
                onChange={(e) => {
                  setIsSeeking(true);
                  setSeekPreview(Number(e.target.value));
                }}
                onMouseUp={(e) => {
                  seekTo(Number(e.target.value));
                  setIsSeeking(false);
                }}
                onTouchEnd={(e) => {
                  seekTo(Number(e.target.value));
                  setIsSeeking(false);
                }}
                className="range-slider flex-1"
                style={{
                  background: `linear-gradient(to right, #7c5cff 0%, #c14fd6 ${progressPercent}%, rgba(255,255,255,0.15) ${progressPercent}%)`,
                }}
                aria-label="Seek"
              />
              <span className="w-10 shrink-0 text-xs text-white/40">
                {formatTime(duration)}
              </span>
            </div>

            {/* Transport controls */}
            <div className="flex items-center gap-5 sm:gap-7">
              <button
                type="button"
                onClick={() => toggleFavorite(currentVideo)}
                className="rounded-full p-2 text-white/60 transition-colors hover:text-accent-magenta"
                aria-label={
                  favorited ? "Remove from favorites" : "Add to favorites"
                }
              >
                {favorited ? (
                  <HiHeart className="h-5 w-5 text-accent-magenta" />
                ) : (
                  <HiOutlineHeart className="h-5 w-5" />
                )}
              </button>

              <button
                type="button"
                onClick={playPrevious}
                disabled={queue.length < 2}
                className="rounded-full p-2 text-white/80 transition-colors hover:text-white disabled:opacity-30"
                aria-label="Previous track"
              >
                <HiBackward className="h-7 w-7" />
              </button>

              <button
                type="button"
                onClick={togglePlay}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-gradient text-white shadow-glow transition-transform hover:scale-105"
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? (
                  <HiPause className="h-7 w-7" />
                ) : (
                  <HiPlay className="h-7 w-7" />
                )}
              </button>

              <button
                type="button"
                onClick={playNext}
                disabled={queue.length < 2}
                className="rounded-full p-2 text-white/80 transition-colors hover:text-white disabled:opacity-30"
                aria-label="Next track"
              >
                <HiForward className="h-7 w-7" />
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                className="rounded-full p-2 text-white/60 transition-colors hover:text-white"
                aria-label={
                  isFullscreen ? "Exit fullscreen" : "Enter fullscreen"
                }
              >
                {isFullscreen ? (
                  <HiArrowsPointingIn className="h-5 w-5" />
                ) : (
                  <HiArrowsPointingOut className="h-5 w-5" />
                )}
              </button>
            </div>

            {/* Volume control */}
            <div className="flex w-full max-w-xs items-center gap-3">
              <button
                type="button"
                onClick={toggleMute}
                className="text-white/60 transition-colors hover:text-white"
                aria-label={muted ? "Unmute" : "Mute"}
              >
                {muted || volume === 0 ? (
                  <HiSpeakerXMark className="h-5 w-5" />
                ) : (
                  <HiSpeakerWave className="h-5 w-5" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={muted ? 0 : volume}
                onChange={(e) => changeVolume(Number(e.target.value))}
                className="range-slider flex-1"
                style={{
                  background: `linear-gradient(to right, #3ce7d6 0%, #3ce7d6 ${
                    muted ? 0 : volume
                  }%, rgba(255,255,255,0.15) ${muted ? 0 : volume}%)`,
                }}
                aria-label="Volume"
              />
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default Player;
