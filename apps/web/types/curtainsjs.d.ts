declare module "curtainsjs" {
  export interface CurtainsParams {
    container?: HTMLElement | string | null;
    alpha?: boolean;
    premultipliedAlpha?: boolean;
    antialias?: boolean;
    depth?: boolean;
    failIfMajorPerformanceCaveat?: boolean;
    preserveDrawingBuffer?: boolean;
    stencil?: boolean;
    autoResize?: boolean;
    autoRender?: boolean;
    watchScroll?: boolean;
    pixelRatio?: number;
    renderingScale?: number;
    production?: boolean;
  }

  export interface PlaneParams {
    widthSegments?: number;
    heightSegments?: number;
    renderOrder?: number;
    depthTest?: boolean;
    cullFace?: boolean;
    uniforms?: Record<string, { name?: string; type: string; value: any }>;
    vertexShader?: string;
    fragmentShader?: string;
    vertexShaderID?: string;
    fragmentShaderID?: string;
    texturesOptions?: Record<string, any>;
    crossOrigin?: string;
    alwaysDraw?: boolean;
    visible?: boolean;
    transparent?: boolean;
    autoloadSources?: boolean;
    watchScroll?: boolean;
    fov?: number;
  }

  export class Curtains {
    constructor(params?: CurtainsParams);
    container: HTMLElement;
    gl: WebGLRenderingContext | null;
    pixelRatio: number;
    planes: Plane[];
    setContainer(container: HTMLElement | string): void;
    render(): void;
    resize(): void;
    dispose(): void;
    destroy(): void;
    onRender(callback: () => void): Curtains;
    onSuccess(callback: () => void): Curtains;
    onError(callback: () => void): Curtains;
    onContextLost(callback: () => void): Curtains;
    enableDrawing(): void;
    disableDrawing(): void;
    needRender(): void;
  }

  export class Plane {
    constructor(renderer: Curtains | any, htmlElement: HTMLElement, params?: PlaneParams);
    htmlElement: HTMLElement;
    uniforms: Record<string, { type: string; value: any }>;
    textures: any[];
    alwaysDraw: boolean;
    visible: boolean;
    scale: { x: number; y: number; set(x: number, y: number): void };
    relativePosition: { x: number; y: number; set(x: number, y: number): void };
    onReady(callback: () => void): Plane;
    onRender(callback: () => void): Plane;
    onLeaveView(callback: () => void): Plane;
    onReEnterView(callback: () => void): Plane;
    updatePosition(): void;
    setRelativePosition(x: number, y: number): void;
    setScale(scaleX: number, scaleY: number): void;
    play(): void;
    pause(): void;
    onError(callback: () => void): Plane;
  }

  export class Texture {
    constructor(renderer: any, params?: any);
    scale: { x: number; y: number };
    offset: { x: number; y: number };
  }

  export class Vec2 {
    constructor(x?: number, y?: number);
    x: number;
    y: number;
  }

  export class Vec3 {
    constructor(x?: number, y?: number, z?: number);
    x: number;
    y: number;
    z: number;
  }

  export class Mat4 {
    constructor();
    elements: Float32Array;
  }
}
