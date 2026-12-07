# Changelog

## [Unreleased]

_No unreleased changes yet._

## [0.1.1] - 2026-12-07

### Fixed
- Regenerated narrated media audio with full text. The first published narration pass produced truncated 1.872s clips because the generation command passed text through shell-quoted CLI args.
- Rebuilt integrated narrated WebM media using direct Presenter TTS SDK calls (edge, serious voice) and verified durations with ffprobe (7.44s to 10.80s).

### Notes
- SemVer: PATCH (hotfix). No new feature or contract change; corrected broken generated audio output.

## [0.1.0] - 2026-12-07

### Added
- Initial public presentation page with screenshots, scenario videos, and integrated per-media voice-over narration.