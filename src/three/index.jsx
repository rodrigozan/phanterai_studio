// Ponto de entrada separado só para os testes 3D, para não mexer no src/Root.jsx das marcas.
// Render: yarn remotion render src/three/index.jsx Teste3D out/three/teste3d.mp4 --gl=swangle --concurrency=1
import { Composition, registerRoot } from "remotion";
import { Teste3D } from "./Teste3D";
import { BitResolveLookTeste } from "../../marcas/bitresolve/src/episodios/LookTeste";
import { BitResolveEp01, EP01_FPS, EP01_FRAMES } from "../../marcas/bitresolve/src/episodios/Ep01";
import { BitResolveEp01Capa } from "../../marcas/bitresolve/src/episodios/Ep01Capa";
import { RaioXEp01, RAIOX_EP01_FPS, RAIOX_EP01_FRAMES } from "../../marcas/raiox3d/src/episodios/Ep01";
import { RaioXEp02, RAIOX_EP02_FPS, RAIOX_EP02_FRAMES } from "../../marcas/raiox3d/src/episodios/Ep02";
import { RaioXEp03, RAIOX_EP03_FPS, RAIOX_EP03_FRAMES } from "../../marcas/raiox3d/src/episodios/Ep03";
import { RaioXEp06, RAIOX_EP06_FPS, RAIOX_EP06_FRAMES } from "../../marcas/raiox3d/src/episodios/Ep06";
import { RaioXEp08, RAIOX_EP08_FPS, RAIOX_EP08_FRAMES } from "../../marcas/raiox3d/src/episodios/Ep08";
import { RaioXEp09, RAIOX_EP09_FPS, RAIOX_EP09_FRAMES } from "../../marcas/raiox3d/src/episodios/Ep09";
import { RaioXEp26, RAIOX_EP26_FPS, RAIOX_EP26_FRAMES } from "../../marcas/raiox3d/src/episodios/Ep26";
import { RaioXEp31, RAIOX_EP31_FPS, RAIOX_EP31_FRAMES } from "../../marcas/raiox3d/src/episodios/Ep31";
import { RaioXEp32, RaioXEp32Capa, RAIOX_EP32_FPS, RAIOX_EP32_FRAMES } from "../../marcas/raiox3d/src/episodios/Ep32";
import { RaioXEp33, RaioXEp33Capa, RAIOX_EP33_FPS, RAIOX_EP33_FRAMES } from "../../marcas/raiox3d/src/episodios/Ep33";
import { RaioXEp34, RaioXEp34Capa, RAIOX_EP34_FPS, RAIOX_EP34_FRAMES } from "../../marcas/raiox3d/src/episodios/Ep34";
import { RaioXEp35, RaioXEp35Capa, RAIOX_EP35_FPS, RAIOX_EP35_FRAMES } from "../../marcas/raiox3d/src/episodios/Ep35";
import { RaioXEp36, RaioXEp36Capa, RAIOX_EP36_FPS, RAIOX_EP36_FRAMES } from "../../marcas/raiox3d/src/episodios/Ep36";

const Root3D = () => (
  <>
    <Composition id="Teste3D" component={Teste3D} width={1080} height={1920} fps={30} durationInFrames={150} />
    <Composition
      id="BitResolveLookTeste"
      component={BitResolveLookTeste}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={90}
    />
    <Composition
      id="BitResolveEp01"
      component={BitResolveEp01}
      width={1080}
      height={1920}
      fps={EP01_FPS}
      durationInFrames={EP01_FRAMES}
    />
    <Composition id="BitResolveEp01Capa" component={BitResolveEp01Capa} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition
      id="RaioXEp01"
      component={RaioXEp01}
      width={1080}
      height={1920}
      fps={RAIOX_EP01_FPS}
      durationInFrames={RAIOX_EP01_FRAMES}
    />
    <Composition
      id="RaioXEp02"
      component={RaioXEp02}
      width={1080}
      height={1920}
      fps={RAIOX_EP02_FPS}
      durationInFrames={RAIOX_EP02_FRAMES}
    />
    <Composition
      id="RaioXEp03"
      component={RaioXEp03}
      width={1080}
      height={1920}
      fps={RAIOX_EP03_FPS}
      durationInFrames={RAIOX_EP03_FRAMES}
    />
    <Composition
      id="RaioXEp06"
      component={RaioXEp06}
      width={1080}
      height={1920}
      fps={RAIOX_EP06_FPS}
      durationInFrames={RAIOX_EP06_FRAMES}
    />
    <Composition
      id="RaioXEp08"
      component={RaioXEp08}
      width={1080}
      height={1920}
      fps={RAIOX_EP08_FPS}
      durationInFrames={RAIOX_EP08_FRAMES}
    />
    <Composition
      id="RaioXEp09"
      component={RaioXEp09}
      width={1080}
      height={1920}
      fps={RAIOX_EP09_FPS}
      durationInFrames={RAIOX_EP09_FRAMES}
    />
    <Composition
      id="RaioXEp26"
      component={RaioXEp26}
      width={1080}
      height={1920}
      fps={RAIOX_EP26_FPS}
      durationInFrames={RAIOX_EP26_FRAMES}
    />
    <Composition
      id="RaioXEp31"
      component={RaioXEp31}
      width={1080}
      height={1920}
      fps={RAIOX_EP31_FPS}
      durationInFrames={RAIOX_EP31_FRAMES}
    />
    <Composition
      id="RaioXEp32"
      component={RaioXEp32}
      width={1080}
      height={1920}
      fps={RAIOX_EP32_FPS}
      durationInFrames={RAIOX_EP32_FRAMES}
    />
    <Composition id="RaioXEp32Capa" component={RaioXEp32Capa} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="RaioXEp33" component={RaioXEp33} width={1080} height={1920} fps={RAIOX_EP33_FPS} durationInFrames={RAIOX_EP33_FRAMES} />
    <Composition id="RaioXEp33Capa" component={RaioXEp33Capa} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="RaioXEp34" component={RaioXEp34} width={1080} height={1920} fps={RAIOX_EP34_FPS} durationInFrames={RAIOX_EP34_FRAMES} />
    <Composition id="RaioXEp34Capa" component={RaioXEp34Capa} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="RaioXEp35" component={RaioXEp35} width={1080} height={1920} fps={RAIOX_EP35_FPS} durationInFrames={RAIOX_EP35_FRAMES} />
    <Composition id="RaioXEp35Capa" component={RaioXEp35Capa} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="RaioXEp36" component={RaioXEp36} width={1080} height={1920} fps={RAIOX_EP36_FPS} durationInFrames={RAIOX_EP36_FRAMES} />
    <Composition id="RaioXEp36Capa" component={RaioXEp36Capa} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);

registerRoot(Root3D);
