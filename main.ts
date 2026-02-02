import { App, Notice, Plugin, PluginSettingTab, Setting } from "obsidian";
import { readCounter, writeCounter } from "./storage";
import { trackEvent } from "./analytics";

interface VaultOpsTagNormalizerSettings {
  enableAnalytics: boolean;
}

const DEFAULT_SETTINGS: VaultOpsTagNormalizerSettings = {
  enableAnalytics: false
};

export default class VaultOpsTagNormalizerPlugin extends Plugin {
  settings: VaultOpsTagNormalizerSettings = DEFAULT_SETTINGS;

  async onload(): Promise<void> {
    await this.loadSettings();
    this.addCommand({
      id: "vault-ops-tag-normalizer-run-sample-command",
      name: "Vault Ops - Tag Normalizer: Run sample command",
      callback: () => {
        new Notice("Vault Ops - Tag Normalizer is active.");
      }
    });

    const currentCount = await readCounter(this);
    await writeCounter(this, currentCount + 1);
    trackEvent("plugin_loaded", { slug: "vault-ops-tag-normalizer" });
    this.addSettingTab(new VaultOpsTagNormalizerSettingTab(this.app, this));
  }

  onunload(): void {
    // no-op
  }

  async loadSettings(): Promise<void> {
    this.settings = { ...DEFAULT_SETTINGS, ...(await this.loadData()) };
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }

}

class VaultOpsTagNormalizerSettingTab extends PluginSettingTab {
  plugin: VaultOpsTagNormalizerPlugin;

  constructor(app: App, plugin: VaultOpsTagNormalizerPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName("Enable analytics events")
      .setDesc("Store simple usage counters locally.")
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.enableAnalytics)
          .onChange(async (value) => {
            this.plugin.settings.enableAnalytics = value;
            await this.plugin.saveSettings();
          })
      );
  }
}
