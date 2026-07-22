export interface OBSSceneItem {
  sceneName: string;
  sceneIndex: number;
}

export interface OBSSource {
  sourceName: string;
  sourceType: string;
}

export interface BeaconCastAPI {
  auth: {
    login: (
      username: string,
      password: string,
    ) => Promise<{ ok: boolean; role?: string; error?: string }>;
    createUser: (
      username: string,
      password: string,
      role: "admin" | "operator",
    ) => Promise<{ ok: boolean; error?: string }>;
    hasUsers: () => Promise<boolean>;
  };
  obs: {
    connect: () => Promise<{ ok: boolean; error?: string }>;
    disconnect: () => Promise<void>;
    getStatus: () => Promise<
      "connected" | "disconnected" | "connecting" | "error"
    >;
    listScenes: () => Promise<OBSSceneItem[]>;
    getCurrentProgramScene: () => Promise<string>;
    getCurrentPreviewScene: () => Promise<string>;
    setPreviewScene: (sceneName: string) => Promise<void>;
    triggerTransition: () => Promise<void>;
    listSources: (sceneName: string) => Promise<OBSSource[]>;
    onStatusChange: (callback: (status: string) => void) => void;
    onScenesChanged: (callback: () => void) => void;
    createScene: (sceneName: string) => Promise<void>;
    setActiveSource: (sceneName: string, sceneItemId: number) => Promise<void>;
    captureSource: (sourceName: string) => Promise<string | null>;
    listInputKinds: () => Promise<string[]>;
    createSource: (
      sceneName: string,
      sourceName: string,
      inputKind: string,
      settings: Record<string, unknown>,
    ) => Promise<number>;
    fitSourceToScreen: (
      sceneName: string,
      sceneItemId: number,
    ) => Promise<void>;
    getPropertyItems: (
      inputName: string,
      propertyName: string,
    ) => Promise<{ itemName: string; itemValue: string }[]>;
    setInputSettings: (
      inputName: string,
      settings: Record<string, unknown>,
    ) => Promise<void>;
    removeInput: (inputName: string) => Promise<void>;
  };
  settings: {
    getOBSConfig: () => Promise<{
      host: string;
      port: number;
      password: string;
    }>;
    setOBSConfig: (config: {
      host: string;
      port: number;
      password: string;
    }) => Promise<void>;
  };
  overlay: {
    getState: () => Promise<{
      ticker: { visible: boolean; text: string; speed: number };
      lowerThird: { visible: boolean; title: string; subtitle: string };
    }>;
    getURL: () => Promise<string>;
    updateTicker: (
      patch: Partial<{ visible: boolean; text: string; speed: number }>,
    ) => Promise<void>;
    updateLowerThird: (
      patch: Partial<{ visible: boolean; title: string; subtitle: string }>,
    ) => Promise<void>;
  };
  preview: {
    onFrame: (
      callback: (data: {
        preview: string | null;
        program: string | null;
      }) => void,
    ) => void;
  };
}

declare global {
  interface Window {
    beaconcast: BeaconCastAPI;
  }
}

export interface OBSSource {
  sourceName: string;
  sourceType: string;
  sceneItemId: number;
  sceneItemEnabled: boolean;
}
