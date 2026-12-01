import { OrbitControls } from '@react-three/drei/core/OrbitControls';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Component, useEffect, useRef } from 'react';
import type { ComponentRef, PropsWithChildren } from 'react';
import { Spherical, Vector3 } from 'three';
import { textos } from '../../i18n/textos';
import type { PasoAnimado } from '../../lib/avatar/fuentes';
import { Reproductor3D } from './Reproductor3D';

export type OrdenVista =
  | 'izquierda'
  | 'derecha'
  | 'acercar'
  | 'alejar'
  | 'restablecer';
type Orden = { tipo: OrdenVista } | null;
type Encuadre = {
  posicion: [number, number, number];
  objetivo: [number, number, number];
  min: number;
  max: number;
};

const encuadres: Record<'general' | 'torso', Encuadre> = {
  general: { posicion: [0, 0.9, 6], objetivo: [0, 0.78, 0], min: 3.2, max: 8 },
  torso: { posicion: [0, 1.49, 1.46], objetivo: [0, 1.49, 0], min: 1.28, max: 3.2 },
};

function Vista({ orden, encuadre }: { orden: Orden; encuadre: Encuadre }) {
  const control = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera, invalidate } = useThree();

  useEffect(() => {
    const orbit = control.current;
    if (!orden || !orbit) return;
    if (orden.tipo === 'restablecer') {
      camera.position.set(...encuadre.posicion);
      orbit.target.set(...encuadre.objetivo);
    } else {
      const coordenadas = new Spherical().setFromVector3(
        camera.position.clone().sub(orbit.target),
      );
      if (orden.tipo === 'izquierda') coordenadas.theta -= Math.PI / 10;
      if (orden.tipo === 'derecha') coordenadas.theta += Math.PI / 10;
      if (orden.tipo === 'acercar')
        coordenadas.radius = Math.max(encuadre.min, coordenadas.radius * 0.85);
      if (orden.tipo === 'alejar')
        coordenadas.radius = Math.min(encuadre.max, coordenadas.radius / 0.85);
      camera.position
        .copy(orbit.target)
        .add(new Vector3().setFromSpherical(coordenadas));
    }
    orbit.update();
    invalidate();
  }, [camera, invalidate, orden, encuadre]);

  return (
    <OrbitControls
      ref={control}
      target={encuadre.objetivo}
      enablePan={false}
      enableDamping={false}
      minDistance={encuadre.min}
      maxDistance={encuadre.max}
      minPolarAngle={0.72}
      maxPolarAngle={2}
    />
  );
}

function Ciclo({
  tiempo,
  enMarcha,
  alFallar,
  bajarCalidad,
}: {
  tiempo: number;
  enMarcha: boolean;
  alFallar: () => void;
  bajarCalidad: () => void;
}) {
  const { gl, invalidate } = useThree();
  const lentos = useRef(0);
  useEffect(() => {
    invalidate();
  }, [invalidate, tiempo]);
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', textos.avatar.lienzo);
    canvas.addEventListener('webglcontextlost', alFallar);
    return () => canvas.removeEventListener('webglcontextlost', alFallar);
  }, [alFallar, gl]);

  useFrame((_estado, delta) => {
    if (!enMarcha || document.visibilityState !== 'visible') {
      lentos.current = 0;
      return;
    }
    lentos.current = delta > 0.09 ? lentos.current + 1 : 0;
    if (lentos.current === 6) bajarCalidad();
  });
  return null;
}

function NotificarError({ alFallar }: { alFallar: () => void }) {
  useEffect(alFallar, [alFallar]);
  return null;
}

class LimiteWebGL extends Component<
  PropsWithChildren<{ alFallar: () => void }>,
  { error: boolean }
> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <NotificarError alFallar={this.props.alFallar} />
    ) : (
      this.props.children
    );
  }
}

export default function EscenaAvatar({
  paso,
  indice,
  orden,
  encuadre = 'general',
  alFallar,
  alIniciar,
  bajarCalidad,
  calidadBaja,
  enMarcha,
}: {
  paso: PasoAnimado;
  indice: string;
  orden: Orden;
  encuadre?: keyof typeof encuadres;
  alFallar: () => void;
  alIniciar: () => void;
  bajarCalidad: () => void;
  calidadBaja: boolean;
  enMarcha: boolean;
}) {
  const vista = encuadres[encuadre];
  return (
    <LimiteWebGL alFallar={alFallar}>
      <Canvas
        dpr={calidadBaja ? 1 : [1, 1.5]}
        frameloop="demand"
        camera={{ position: [...vista.posicion], fov: 39 }}
        gl={{ alpha: false, antialias: true }}
        fallback={textos.avatar.sinWebGL}
        onCreated={alIniciar}
      >
        <color attach="background" args={['#e6efee']} />
        <hemisphereLight args={['#ffffff', '#cadbd8', 1.1]} />
        <directionalLight position={[3, 5, 6]} intensity={1.8} />
        <directionalLight position={[-4, 2, 3]} intensity={0.5} />
        <Reproductor3D key={indice} {...paso} />
        <Vista orden={orden} encuadre={vista} />
        <Ciclo
          tiempo={paso.tiempoMs}
          enMarcha={enMarcha}
          alFallar={alFallar}
          bajarCalidad={bajarCalidad}
        />
      </Canvas>
    </LimiteWebGL>
  );
}
