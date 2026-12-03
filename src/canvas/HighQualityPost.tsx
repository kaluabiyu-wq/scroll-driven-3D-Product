import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { VignetteShader } from 'three/examples/jsm/shaders/VignetteShader.js';
import { Vector2 } from 'three';

/** High-tier-only cinematic post stack. Other tiers keep the lean default renderer. */
export default function HighQualityPost() {
  const { gl, scene, camera, size } = useThree();
  const composer = useMemo(() => {
    const instance = new EffectComposer(gl);
    instance.addPass(new RenderPass(scene, camera));
    instance.addPass(new UnrealBloomPass(new Vector2(size.width, size.height), 0.16, 0.55, 0.9));
    instance.addPass(new BokehPass(scene, camera, {
      focus: 4.2,
      aperture: 0.000035,
      maxblur: 0.0035,
    }));
    const vignette = new ShaderPass(VignetteShader);
    vignette.uniforms['offset'].value = 0.9;
    vignette.uniforms['darkness'].value = 0.72;
    instance.addPass(vignette);
    return instance;
  }, [gl, scene, camera]);

  useEffect(() => {
    composer.setPixelRatio(gl.getPixelRatio());
    composer.setSize(size.width, size.height);
  }, [composer, gl, size.width, size.height]);

  useEffect(() => () => composer.dispose(), [composer]);

  useFrame((_, delta) => composer.render(delta), 1);
  return null;
}
