# Changelog

## [1.0.1] - 2026-07-17

### Fixed
- Gracefully warn and skip provider registration when 9router is offline
- Allow `NINEROUTER_KEY`, `PI_9ROUTER_KEY`, `NINEROUTER_URL`, and `PI_9ROUTER_URL` overrides
- Extract model mapping into a reusable helper and keep startup failure-soft

## [1.0.0] - 2026-07-17

### Added
- Initial release
- Dynamic model discovery from 9router `/v1/models` API
- Support for all 9router provider prefixes (kr/, glm/, kimi/, deepseek/, etc.)
- Automatic reasoning flag detection from model capabilities
- Fallback to minimal set if 9router is unreachable
