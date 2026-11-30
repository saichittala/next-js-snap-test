declare module "imagetracerjs" {
  export interface ImageTracerOptions {
    corsenabled?: boolean;
    ltres?: number;
    qtres?: number;
    pathomit?: number;
    rightangleenhance?: boolean;
    colorsampling?: number;
    numberofcolors?: number;
    mincolorratio?: number;
    colorquantcycles?: number;
    layering?: number;
    strokewidth?: number;
    linefilter?: boolean;
    scale?: number;
    roundcoords?: number;
    viewbox?: boolean;
    desc?: boolean;
    lcpr?: number;
    qcpr?: number;
    blurradius?: number;
    blurdelta?: number;
    pal?: Array<{ r: number; g: number; b: number; a: number }>;
  }

  export function imagedataToSVG(
    imgdata: ImageData,
    options?: ImageTracerOptions
  ): string;

  export function imageToSVG(
    url: string,
    callback: (svgString: string) => void,
    options?: ImageTracerOptions
  ): void;

  export const optionpresets: Record<string, Partial<ImageTracerOptions>>;
}
