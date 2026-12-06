import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";

export const Camera = ({ posicao, alvo, fov = 40 }) => {
  const camera = useThree((s) => s.camera);
  const [px, py, pz] = posicao;
  const [ax, ay, az] = alvo;
  useLayoutEffect(() => {
    camera.position.set(px, py, pz);
    camera.fov = fov;
    camera.updateProjectionMatrix();
    camera.lookAt(ax, ay, az);
  }, [camera, px, py, pz, ax, ay, az, fov]);
  return null;
};
