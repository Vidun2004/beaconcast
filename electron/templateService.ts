import store, { type Template } from "./store";
import * as obsService from "./obsService";

export function listTemplates(): Template[] {
  return store.get("templates");
}

export async function saveCurrentAsTemplate(name: string): Promise<void> {
  const scenes = await obsService.listScenes();
  const templateScenes: Template["scenes"] = [];

  for (const scene of scenes) {
    const sources = await obsService.listSources(scene.sceneName);
    const templateSources: Template["scenes"][number]["sources"] = [];

    for (const src of sources) {
      const { inputSettings, inputKind } = await obsService.getInputSettings(
        src.sourceName,
      );
      let transform: Template["scenes"][number]["sources"][number]["transform"] =
        null;
      try {
        const t = await obsService.getSceneItemTransform(
          scene.sceneName,
          src.sceneItemId,
        );
        transform = {
          xPct: t.positionX / 1920,
          yPct: t.positionY / 1080,
          wPct: t.boundsWidth / 1920,
          hPct: t.boundsHeight / 1080,
        };
      } catch {
        // some source types don't support bounds transforms — skip silently
      }
      templateSources.push({
        sourceName: src.sourceName,
        inputKind,
        settings: inputSettings,
        transform,
      });
    }

    templateScenes.push({
      sceneName: scene.sceneName,
      sources: templateSources,
    });
  }

  const templates = store.get("templates");
  templates.push({
    id: crypto.randomUUID(),
    name,
    createdAt: Date.now(),
    scenes: templateScenes,
  });
  store.set("templates", templates);
}

export async function loadTemplateClearExisting(
  templateId: string,
): Promise<void> {
  const templates = store.get("templates");
  const template = templates.find((t) => t.id === templateId);
  if (!template) throw new Error("Template not found");

  const existingScenes = await obsService.listScenes();
  const tempSceneName = "__BeaconCastTemp__";

  try {
    await obsService.createScene(tempSceneName);
  } catch {
    // may already exist from a previously interrupted run — fine
  }
  await obsService.setProgramScene(tempSceneName);

  for (const scene of existingScenes) {
    if (scene.sceneName === tempSceneName) continue;
    try {
      await obsService.removeScene(scene.sceneName);
    } catch {
      // keep clearing the rest even if one scene fails to delete
    }
  }

  await loadTemplate(templateId);

  try {
    await obsService.removeScene(tempSceneName);
  } catch {
    // non-fatal — worst case an extra empty scene remains
  }
}

export async function loadTemplate(templateId: string): Promise<void> {
  const templates = store.get("templates");
  const template = templates.find((t) => t.id === templateId);
  if (!template) throw new Error("Template not found");

  for (const scene of template.scenes) {
    try {
      await obsService.createScene(scene.sceneName);
    } catch {
      // scene already exists — fine, we just add sources into it
    }

    for (const src of scene.sources) {
      try {
        const sceneItemId = await obsService.createSource(
          scene.sceneName,
          src.sourceName,
          src.inputKind,
          src.settings,
        );
        if (src.transform) {
          await obsService.setSceneItemBox(
            scene.sceneName,
            sceneItemId,
            src.transform,
          );
        }
      } catch {
        // a source with this name likely already exists in the scene — skip rather than abort the whole load
      }
    }
  }
}

export function deleteTemplate(templateId: string) {
  const templates = store.get("templates");
  store.set(
    "templates",
    templates.filter((t) => t.id !== templateId),
  );
}
