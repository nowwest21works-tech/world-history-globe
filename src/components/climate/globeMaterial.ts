import * as THREE from "three";
import { assetPath } from "@/lib/assetPath";
import { greenSahara, iceThreshold, seaLevel, seaThreshold } from "@/lib/climate";
import type { AstroYear } from "@/types/event";

/**
 * 地球の材質。ふだんは three-globe の標準と同じ見え方で、「気候と海面」モードのときだけ
 * 現れた陸地・氷床・緑のサハラを重ねる。地図データは最初にモードを開いたときに読み込む。
 */
export function createGlobeMaterial() {
  const blank = new THREE.DataTexture(new Uint8Array([255, 0, 0, 255]), 1, 1);
  blank.needsUpdate = true;
  const u = {
    uLayers: { value: blank as THREE.Texture },
    uOn: { value: 0 },
    uSea: { value: 1 },
    uIce: { value: 1 },
    uGreen: { value: 0 },
  };
  const material = new THREE.MeshPhongMaterial();
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform sampler2D uLayers; uniform float uOn, uSea, uIce, uGreen;`,
      )
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
#ifdef USE_MAP
if (uOn > 0.0) {
  vec3 L = texture2D(uLayers, vMapUv).rgb;
  float isLand = smoothstep(0.955, 0.985, L.r);
  float e = max(fwidth(L.r), 0.004);
  // 現れた陸地：いまの陸と見分けられるよう、黄みのある色にする。深いところほど少し暗い
  float shelf = smoothstep(uSea - e, uSea + e, L.r) * (1.0 - isLand);
  vec3 shelfCol = mix(vec3(0.36, 0.27, 0.10), vec3(0.62, 0.50, 0.22), smoothstep(uSea, 1.0, L.r));
  // 水ぎわを細く明るくする
  float shore = (1.0 - smoothstep(e, e * 3.0, abs(L.r - uSea))) * (1.0 - isLand);
  shelfCol = mix(shelfCol, vec3(0.92, 0.82, 0.55), shore * 0.55);
  float green = L.b * uGreen * isLand;
  float lum = dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1));
  vec3 c = mix(diffuseColor.rgb, vec3(0.10, 0.24, 0.05) * (0.45 + 1.1 * lum), green * 0.85);
  c = mix(c, shelfCol, shelf * step(0.0001, 0.94 - uSea));
  float ie = max(fwidth(L.g), 0.012);
  float ice = smoothstep(uIce - ie, uIce + ie, L.g);
  c = mix(c, vec3(0.80, 0.88, 0.95) * (0.86 + 0.14 * smoothstep(uIce, uIce + 0.25, L.g)), ice * 0.96);
  diffuseColor.rgb = mix(diffuseColor.rgb, c, uOn);
}
#endif`,
      );
  };

  let loading = false;
  let disposed = false;
  let wanted = false;
  let loaded = false;
  const apply = () => {
    u.uOn.value = wanted && loaded ? 1 : 0;
  };
  return {
    material,
    /** year が null なら通常の地球に戻す。onState は地図データの読み込み結果 */
    setYear(year: AstroYear | null, onState: (s: "ready" | "error") => void) {
      wanted = year !== null;
      if (year !== null) {
        u.uSea.value = seaThreshold(seaLevel(year));
        u.uIce.value = iceThreshold(year);
        u.uGreen.value = greenSahara(year);
        if (!loading) {
          loading = true;
          new THREE.TextureLoader().load(
            assetPath("/climate/layers.webp"),
            (t) => {
              if (disposed) return t.dispose();
              t.colorSpace = THREE.NoColorSpace; // 色ではなく数値として使う
              t.wrapS = THREE.RepeatWrapping;
              t.generateMipmaps = false;
              t.minFilter = THREE.LinearFilter;
              u.uLayers.value = t;
              loaded = true;
              apply();
              onState("ready");
            },
            undefined,
            () => {
              loading = false;
              if (!disposed) onState("error");
            },
          );
        }
      }
      apply();
    },
    dispose() {
      disposed = true;
      u.uLayers.value.dispose();
      blank.dispose();
    },
  };
}
