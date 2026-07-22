# pi-9router-provider

Dynamic provider bridge for [9Router](https://github.com/decolua/9router) in the pi coding agent.

## Features

- **Auto-discovery**: Fetches models from `http://127.0.0.1:20128/v1/models` at startup
- **Zero maintenance**: Connect new providers in 9router dashboard → `/reload` in pi → models appear
- **Free models**: Kiro (`kr/*`) models work after OAuth connect (no payment needed)

## Setup

### 1. Run 9router locally

```bash
# Docker (recommended)
docker run -d --name 9router -p 20128:20128 -v ~/.9router:/app/data decolua/9router:latest

# Or npm global
npm i -g 9router
9router
```

### 2. Generate API key

```bash
# Login and create key via API
curl -X POST http://127.0.0.1:20128/api/login \
  -H "Content-Type: application/json" \
  -d '{"password":"123456"}'

# Copy the cookie from response, then:
curl -X POST http://127.0.0.1:20128/api/keys \
  -H "Cookie: auth-token=<your-cookie>" \
  -H "Content-Type: application/json" \
  -d '{"name":"pi-bridge"}'

# Save the returned sk-... key
```

### 3. Install in pi

Add to `~/.config/pi/agent/settings.json`:

```json
{
  "packages": [
    "git:github.com/yanralapdy/pi-9router-provider"
  ]
}
```

Or symlink for local development:

```bash
ln -s ~/sites/js/node/pi-9router-provider/index.ts ~/.pi/agent/extensions/9router.ts
```

### 4. Configure the API key

Set `NINEROUTER_KEY` in your machine environment. For example, add it to a local secrets file that your shell sources:

```bash
export NINEROUTER_KEY="your-generated-key"
```

### 5. Connect free providers

Open http://127.0.0.1:20128/dashboard, login (password: `123456`), and connect **Kiro** (free OAuth). This activates `kr/*` models.

### 6. Reload pi

In your pi session:
```
/reload
/model
# Select 9router/kr/claude-sonnet-4.5 or any model
```

## Models

All models from 9router's `/v1/models` endpoint are registered. Free Kiro models include:
- `kr/claude-sonnet-4.5`, `kr/claude-opus-4.7`, `kr/claude-sonnet-5`
- `kr/deepseek-3.2`, `kr/glm-5`, `kr/MiniMax-M2.5`

Cheap backups (need API keys in dashboard):
- `glm/glm-5.1`, `minimax/MiniMax-M2.7`, `kimi/kimi-k2.5`, `deepseek/deepseek-v4-flash`

## License

MIT
