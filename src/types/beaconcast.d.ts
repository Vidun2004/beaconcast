export interface OBSSceneItem {
  sceneName: string;
  sceneIndex: number;
}

export interface OBSSource {
  sourceName: string;
  sourceType: string;
}

export interface StreamStats {
  outputActive: boolean;
  outputDuration: number;
  outputBytes: number;
  outputSkippedFrames: number;
  outputTotalFrames: number;
  outputCongestion: number;
}
export interface RecordStats {
  outputActive: boolean;
  outputPaused: boolean;
  outputDuration: number;
  outputBytes: number;
}

export interface Template {
  id: string;
  name: string;
  createdAt: number;
  scenes: unknown[];
}

export interface BeaconCastAPI {
  files: {
    getPath: (file: File) => string;
  };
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
    startStream: () => Promise<void>;
    stopStream: () => Promise<void>;
    startRecord: () => Promise<void>;
    stopRecord: () => Promise<void>;
    pauseRecord: () => Promise<void>;
    resumeRecord: () => Promise<void>;
    onStats: (
      callback: (data: { stream: StreamStats; record: RecordStats }) => void,
    ) => void;
    triggerTransition: () => Promise<void>;
    listSources: (sceneName: string) => Promise<OBSSource[]>;
    onStatusChange: (callback: (status: string) => void) => void;
    onScenesChanged: (callback: () => void) => void;
    createScene: (sceneName: string) => Promise<void>;
    removeScene: (sceneName: string) => Promise<void>;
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
    getInputSettings: (
      inputName: string,
    ) => Promise<{ inputSettings: Record<string, unknown>; inputKind: string }>;
    getSceneItemTransform: (
      sceneName: string,
      sceneItemId: number,
    ) => Promise<{
      positionX: number;
      positionY: number;
      boundsWidth: number;
      boundsHeight: number;
    }>;
    setSceneItemBox: (
      sceneName: string,
      sceneItemId: number,
      box: { xPct: number; yPct: number; wPct: number; hPct: number },
    ) => Promise<void>;
    getInputVolume: (
      inputName: string,
    ) => Promise<{ inputVolumeMul: number; inputVolumeDb: number }>;
    setInputVolume: (inputName: string, volumeDb: number) => Promise<void>;
    toggleInputMute: (inputName: string) => Promise<boolean>;
    getInputMute: (inputName: string) => Promise<boolean>;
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
      ticker: {
        visible: boolean;
        text: string;
        speed: number;
        position: string;
        direction: string;
        fontSize: number;
        textColor: string;
        bgColor: string;
        bgOpacity: number;
        fontFamily: string;
      };
      lowerThird: { visible: boolean; title: string; subtitle: string };
      logo: {
        visible: boolean;
        url: string;
        xPct: number;
        yPct: number;
        wPct: number;
        hPct: number;
        opacity: number;
        animation: "none" | "spin" | "pulse" | "bounce";
        speed: number; // seconds per cycle
        direction: "cw" | "ccw";
      };
    }>;
    getURL: () => Promise<string>;
    updateTicker: (patch: Record<string, unknown>) => Promise<void>;
    updateLowerThird: (patch: Record<string, unknown>) => Promise<void>;
    updateLogo: (patch: Record<string, unknown>) => Promise<void>;
    uploadLogo: (filePath: string) => Promise<string>;
  };
  preview: {
    onFrame: (
      callback: (data: {
        preview: string | null;
        program: string | null;
      }) => void,
    ) => void;
  };
  templates: {
    list: () => Promise<Template[]>;
    save: (name: string) => Promise<void>;
    load: (templateId: string) => Promise<void>;
    loadClearExisting: (templateId: string) => Promise<void>;
    delete: (templateId: string) => Promise<void>;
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
