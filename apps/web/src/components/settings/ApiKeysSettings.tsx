import { squashAtomCommandFailure } from "@t3tools/client-runtime/state/runtime";
import {
  AuthProvidersManageScope,
  ProviderDriverKind,
  ProviderInstanceId,
  type EnvironmentId,
  type ProviderInstanceEnvironmentVariable,
} from "@t3tools/contracts";
import { msg, T, useGT, useMessages } from "gt-react";
import { useState } from "react";

import {
  useEnvironmentSettings,
  usePersistEnvironmentProviderInstanceMutation,
} from "../../hooks/useSettings";
import { readEnvironmentScope } from "../../state/session";
import { ProviderInstanceIcon } from "../chat/ProviderInstanceIcon";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { toastManager } from "../ui/toast";
import { SecretInput } from "./SecretInput";
import { SettingsRow, SettingsSection } from "./settingsLayout";
import { useSearchableSetting } from "./settingsSearch";

const CLAUDE_DRIVER = ProviderDriverKind.make("claudeAgent");
const CODEX_INSTANCE_ID = ProviderInstanceId.make("codex");

// Each preset adds its own Claude instance, so the subscription sign-in on the default one stays.
// Sensitive values are moved into the server's secret store, not written to settings.json.
const API_KEY_PRESETS = [
  {
    instanceId: ProviderInstanceId.make("claude-api-key"),
    brand: ProviderDriverKind.make("anthropic"),
    service: "Anthropic",
    displayName: "Claude (API key)",
    description: msg(
      "Claude Code billed to your Anthropic API key. Your Claude subscription stays signed in on its own instance.",
    ),
    keyUrl: "https://console.anthropic.com/settings/keys",
    placeholder: "sk-ant-…",
    environment: (key: string): ProviderInstanceEnvironmentVariable[] => [
      { name: "ANTHROPIC_API_KEY", value: key, sensitive: true },
    ],
  },
  {
    instanceId: ProviderInstanceId.make("claude-openrouter"),
    brand: ProviderDriverKind.make("openrouter"),
    service: "OpenRouter",
    displayName: "Claude (OpenRouter)",
    description: msg(
      "Claude Code through OpenRouter, billed to your OpenRouter credits. Add other OpenRouter models as custom models on the new instance.",
    ),
    keyUrl: "https://openrouter.ai/settings/keys",
    placeholder: "sk-or-…",
    environment: (key: string): ProviderInstanceEnvironmentVariable[] => [
      { name: "ANTHROPIC_BASE_URL", value: "https://openrouter.ai/api", sensitive: false },
      { name: "ANTHROPIC_AUTH_TOKEN", value: key, sensitive: true },
      { name: "ANTHROPIC_API_KEY", value: "", sensitive: false },
    ],
  },
] as const;

type ApiKeyPreset = (typeof API_KEY_PRESETS)[number];

export function ApiKeysSettings({
  environmentId,
  readOnly,
  onOpenInstance,
}: {
  readonly environmentId: EnvironmentId;
  readonly readOnly: boolean;
  readonly onOpenInstance: (instanceId: ProviderInstanceId) => void;
}) {
  const setting = useSearchableSetting();
  const gt = useGT();
  const providerInstances = useEnvironmentSettings(environmentId).providerInstances;

  return (
    <SettingsSection
      {...setting("api-keys")}
      description={gt`Paste a key to add a pay-as-you-go provider next to your subscriptions. Pick it in the model menu when your plan runs low.`}
    >
      {API_KEY_PRESETS.map((preset) => (
        <ApiKeyPresetRow
          key={preset.instanceId}
          environmentId={environmentId}
          preset={preset}
          added={providerInstances?.[preset.instanceId] !== undefined}
          readOnly={readOnly}
          onOpenInstance={onOpenInstance}
        />
      ))}
      <SettingsRow
        title={
          <span className="inline-flex items-center gap-2.5">
            <ProviderInstanceIcon
              driverKind={ProviderDriverKind.make("openai")}
              displayName="OpenAI"
              badgeContent="none"
            />
            OpenAI
          </span>
        }
        description={
          <span className="block ps-7.5">
            <T>
              Codex takes an OpenAI key in its own sign-in. Open Codex, choose Sign in, then API
              key.
            </T>
          </span>
        }
        control={
          <Button size="xs" variant="outline" onClick={() => onOpenInstance(CODEX_INSTANCE_ID)}>
            <T>Open Codex</T>
          </Button>
        }
      />
    </SettingsSection>
  );
}

function ApiKeyPresetRow({
  environmentId,
  preset,
  added,
  readOnly,
  onOpenInstance,
}: {
  readonly environmentId: EnvironmentId;
  readonly preset: ApiKeyPreset;
  readonly added: boolean;
  readonly readOnly: boolean;
  readonly onOpenInstance: (instanceId: ProviderInstanceId) => void;
}) {
  const gt = useGT();
  const m = useMessages();
  const persistProviderInstance = usePersistEnvironmentProviderInstanceMutation(environmentId);
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const trimmedKey = key.trim();

  const save = async () => {
    if (!readEnvironmentScope(environmentId, AuthProvidersManageScope)) return;
    if (trimmedKey.length === 0 || busy) return;
    setBusy(true);
    const result = await persistProviderInstance({
      operation: "create",
      instanceId: preset.instanceId,
      instance: {
        driver: CLAUDE_DRIVER,
        enabled: true,
        displayName: preset.displayName,
        environment: preset.environment(trimmedKey),
      },
    });
    setBusy(false);
    if (result._tag === "Failure") {
      const error = squashAtomCommandFailure(result);
      toastManager.add({
        type: "error",
        title: gt`Could not save the ${{ service: preset.service }} key`,
        description: error instanceof Error ? error.message : gt`The settings update failed.`,
      });
      return;
    }
    setKey("");
    toastManager.add({
      type: "success",
      title: gt`${{ name: preset.displayName }} added`,
      description: gt`Pick it in the model menu to use your ${{ service: preset.service }} key.`,
    });
  };

  const remove = async () => {
    if (!readEnvironmentScope(environmentId, AuthProvidersManageScope) || busy) return;
    setBusy(true);
    const result = await persistProviderInstance({
      operation: "remove",
      instanceId: preset.instanceId,
    });
    setBusy(false);
    if (result._tag === "Failure") {
      toastManager.add({
        type: "error",
        title: gt`Could not remove ${{ name: preset.displayName }}`,
      });
    }
  };

  return (
    <SettingsRow
      title={
        <span className="inline-flex items-center gap-2.5">
          <ProviderInstanceIcon
            driverKind={preset.brand}
            displayName={preset.service}
            badgeContent="none"
          />
          {preset.service}
          {added ? (
            <Badge size="sm" variant="secondary">
              <T>Added</T>
            </Badge>
          ) : null}
        </span>
      }
      description={
        <span className="block ps-7.5">
          {m(preset.description)}{" "}
          <a
            className="text-foreground/80 underline underline-offset-2 hover:text-foreground"
            href={preset.keyUrl}
            rel="noreferrer"
            target="_blank"
          >
            <T>Get a key</T>
          </a>
        </span>
      }
      control={
        readOnly ? null : added ? (
          <div className="flex items-center gap-2">
            <Button size="xs" variant="outline" onClick={() => onOpenInstance(preset.instanceId)}>
              <T>Open</T>
            </Button>
            <Button size="xs" variant="ghost-muted" disabled={busy} onClick={() => void remove()}>
              <T>Remove</T>
            </Button>
          </div>
        ) : (
          <form
            className="flex items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              void save();
            }}
          >
            <SecretInput
              aria-label={gt`${{ service: preset.service }} API key`}
              className="w-52"
              placeholder={preset.placeholder}
              size="sm"
              value={key}
              onChange={(event) => setKey(event.currentTarget.value)}
            />
            <Button size="xs" type="submit" disabled={trimmedKey.length === 0 || busy}>
              <T>Add</T>
            </Button>
          </form>
        )
      }
    />
  );
}
