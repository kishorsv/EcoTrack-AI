/// <reference types="vite/client" />
/// <reference types="@types/google.maps" />

declare module 'troika-three-text' {
  export * from 'troika-types/packages/troika-three-text/dist/src/index';
}

declare module 'three' {
  export * from 'three/src/Three.js';
  export class Timer {
    constructor();
    getDelta(): number;
    getElapsed(): number;
    getTimescale(): number;
    setTimescale(timescale: number): this;
    reset(): this;
    dispose(): this;
    update(timestamp?: number): this;
  }
}

declare module '*.css' {
  const content: { [className: string]: string };
  export default content;
}

declare module '*.svg' {
  const content: string;
  export default content;
}

declare module '*.json' {
  const value: any;
  export default value;
}
