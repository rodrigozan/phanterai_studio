// Ponto de entrada separado só para os testes 3D, para não mexer no src/Root.jsx das marcas.
// Render: yarn remotion render src/three/index.jsx Teste3D out/three/teste3d.mp4 --gl=swangle --concurrency=1
import { Composition, registerRoot } from "remotion";
import { Teste3D } from "./Teste3D";

const Root3D = () => (
  <Composition id="Teste3D" component={Teste3D} width={1080} height={1920} fps={30} durationInFrames={150} />
);

registerRoot(Root3D);
