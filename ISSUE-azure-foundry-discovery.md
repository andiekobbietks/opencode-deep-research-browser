# Azure provider discovery hardcodes `openai.azure.com`, breaking AI Foundry resources

## Summary

The `azure` provider's deployment discovery constructs URLs at `<resource>.openai.azure.com` (Azure OpenAI) regardless of the configured `baseURL`. This causes 401 errors when the resource is an Azure AI Foundry resource hosted at `<resource>.services.ai.azure.com`.

## Steps to reproduce

1. Configure a Foundry resource in `opencode.json`:

```json
{
  "providers": {
    "azure": {
      "settings": {
        "resourceName": "my-foundry-resource",
        "baseURL": "https://my-foundry-resource.services.ai.azure.com/openai/v1"
      }
    }
  }
}
```

2. Run `opencode run --model azure/<deployment-name> "hello"`

3. Observe the warning in debug logs:

```
WARN failed to sync Azure deployments
cause=HttpClientError: non 2xx status code (401 GET
https://my-foundry-resource.openai.azure.com/openai/deployments?api-version=2022-12-01)
```

4. The actual inference request also fails with `Access denied due to invalid subscription key or wrong API endpoint`.

## Root cause

Two locations hardcode `.openai.azure.com`:

**`packages/core/src/plugin/provider/azure.ts` line 58** — discovery endpoint:
```typescript
resource: (name: string) => `https://${name}.openai.azure.com/openai`,
```

**`packages/ai/src/providers/azure.ts` line 38** — inference base URL fallback:
```typescript
const resourceBaseURL = (resourceName: string) => `https://${resourceName.trim()}.openai.azure.com/openai`
```

The discovery guard at line 286 checks `typeof settings?.baseURL !== "string"`, but `providers.get(Provider.ID.azure)?.settings` does not appear to include the config file's `settings.baseURL` at discovery time, so the guard passes and the hardcoded URL is used.

## Expected behavior

When `settings.baseURL` is set to a `services.ai.azure.com` endpoint, discovery should either:
- Use the configured `baseURL` for discovery, or
- Construct discovery URLs at `services.ai.azure.com` when the resource is a Foundry resource, or
- Skip discovery entirely when `baseURL` is set (the current intent of line 286).

## Actual behavior

Discovery always hits `openai.azure.com`, resulting in 401 for Foundry resources.

## Environment

- opencode v2.0.27
- Azure AI Foundry resource (Cognitive Services account) at `services.ai.azure.com`
- Windows 11

## Workaround

Use a custom provider with `@opencode/ai/providers/openai-compatible`:

```json
{
  "providers": {
    "foundry": {
      "package": "@opencode/ai/providers/openai-compatible",
      "settings": {
        "baseURL": "https://<resource>.services.ai.azure.com/openai/v1",
        "apiKey": "<key>"
      },
      "models": {
        "kimi-k2.7-code": { "modelID": "Kimi-K2.7-Code" }
      }
    }
  }
}
```

## Proposed fix

Make `endpoints.resource` respect the configured `baseURL`, or add Foundry host detection:

```typescript
// packages/core/src/plugin/provider/azure.ts
const defaultResourceEndpoint = (name: string, baseURL?: string) => {
  if (baseURL) return baseURL
  return `https://${name}.openai.azure.com/openai`
}
```

Or detect the host from the baseURL:

```typescript
const resource: (name: string) => `https://${name}.openai.azure.com/openai`,
// becomes
const resource: (name: string, baseURL?: string) =>
  baseURL ? new URL(baseURL).origin + new URL(baseURL).pathname
         : `https://${name}.openai.azure.com/openai`,
```
