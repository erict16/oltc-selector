declare module "stripe-gradient" {
  export class Gradient {
    el: HTMLCanvasElement | null;
    uniforms: {
      u_global: {
        value: {
          noiseSpeed: { value: number };
          noiseFreq: { value: [number, number] };
        };
      };
    };
    addIsLoadedClass: () => void;
    initGradient(selector: string): this;
    pause(): void;
    play(): void;
    disconnect(): void;
  }
}
