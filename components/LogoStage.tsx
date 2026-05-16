"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/**
 * 3D logo stage — dark room, top-down spotlight cone, particles,
 * and the supplied SPARK PNG mapped to a plane that subtly tilts with the cursor.
 *
 * Drop the actual logo file at: /public/spark-logo.png
 * (transparent PNG, square — the entire mark including SPARK wordmark + service icons)
 */
export default function LogoStage({ mobile = false }: { mobile?: boolean }) {
  return (
    <Canvas
      dpr={[1, mobile ? 1.5 : 2]}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        alpha: true,
      }}
      camera={{ position: [0, 0, 6], fov: 35 }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <color attach="background" args={["#0e0e10"]} />
      <fog attach="fog" args={["#0e0e10", 6, 18]} />

      {/* room lighting — soft ambient + warm key from above */}
      <ambientLight intensity={0.18} />
      <directionalLight position={[0, 4, 4]} intensity={0.6} color={"#f1c9a4"} />
      <pointLight position={[0, 3.5, 2]} intensity={1.6} color={"#e8a876"} distance={9} decay={2} />
      <pointLight position={[-3, -2, 2]} intensity={0.25} color={"#6b441f"} distance={8} />

      <Suspense fallback={null}>
        <LightCone />
        <Logo mobile={mobile} />
        <Sparkles
          count={mobile ? 60 : 140}
          scale={[8, 6, 4]}
          size={mobile ? 2 : 2.6}
          speed={0.35}
          opacity={0.6}
          color={"#f1c9a4"}
        />
        <FloatingDust count={mobile ? 30 : 60} />
      </Suspense>
    </Canvas>
  );
}

/* ----------------------------- Logo plane ----------------------------- */

function Logo({ mobile }: { mobile: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const planeRef = useRef<THREE.Mesh>(null);
  const targetRot = useRef({ x: 0, y: 0 });
  const { size } = useThree();
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const hasTexture = texture !== null;

  // Defensive loader — won't throw if /spark-logo.png is missing; falls back to a
  // procedural copper checkmark texture below.
  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    loader.load(
      "/spark-logo.png",
      (tex) => {
        if (cancelled) return;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        tex.needsUpdate = true;
        setTexture(tex);
      },
      undefined,
      () => {
        if (!cancelled) {
          // file missing → fallback. Drop the supplied PNG at /public/spark-logo.png to replace.
          console.warn("[LogoStage] /spark-logo.png missing — using procedural fallback.");
        }
      }
    );
    return () => {
      cancelled = true;
    };
  }, []);

  // Build animation: spark ignites → arrow extrudes up → wordmark drops in.
  useEffect(() => {
    if (!groupRef.current || !planeRef.current) return;
    const g = groupRef.current;
    g.scale.set(0.001, 0.001, 0.001);
    g.position.y = -0.6;
    g.rotation.x = 0.4;

    const start = performance.now();
    const dur = 2200;
    let raf = 0;

    const ease = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const tick = () => {
      const t = Math.min(1, (performance.now() - start) / dur);
      const e = ease(t);
      g.scale.setScalar(0.001 + e * 1.0);
      g.position.y = -0.6 + e * 0.6;
      g.rotation.x = 0.4 - e * 0.4;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [hasTexture]);

  // Cursor / gyro parallax tilt
  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      const x = (e.clientX / size.width) * 2 - 1;
      const y = (e.clientY / size.height) * 2 - 1;
      targetRot.current.y = x * 0.18;
      targetRot.current.x = -y * 0.12;
    };
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      targetRot.current.y = (e.gamma / 45) * 0.18;
      targetRot.current.x = (e.beta / 90) * 0.12;
    };
    window.addEventListener("pointermove", onPointer);
    window.addEventListener("deviceorientation", onOrient);
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("deviceorientation", onOrient);
    };
  }, [size]);

  useFrame((_, dt) => {
    if (!groupRef.current) return;
    const g = groupRef.current;
    g.rotation.y += (targetRot.current.y - g.rotation.y) * Math.min(1, dt * 4);
    g.rotation.x += (targetRot.current.x - g.rotation.x) * Math.min(1, dt * 4);
    // gentle idle float
    g.position.y += (Math.sin(performance.now() * 0.0006) * 0.0005);
  });

  // plane aspect — fall back to square if no texture
  const aspect = useMemo(() => {
    const img = (texture as unknown as { image?: { width: number; height: number } } | null)?.image;
    if (img?.width && img?.height) return img.width / img.height;
    return 1;
  }, [texture]);

  const planeH = mobile ? 3.2 : 3.6;
  const planeW = planeH * aspect;

  return (
    <group ref={groupRef}>
      <mesh ref={planeRef} position={[0, 0, 0]}>
        <planeGeometry args={[planeW, planeH, 1, 1]} />
        {hasTexture ? (
          <meshStandardMaterial
            map={texture}
            transparent
            alphaTest={0.02}
            roughness={0.32}
            metalness={0.6}
            emissive={"#3a1f0c"}
            emissiveIntensity={0.18}
            toneMapped
          />
        ) : (
          <FallbackLogoMaterial />
        )}
      </mesh>

      {/* metallic sheen sweep — additive plane in front */}
      <SheenSweep planeW={planeW} planeH={planeH} />
    </group>
  );
}

function FallbackLogoMaterial() {
  // Procedural fallback if no PNG is present yet — a copper checkmark drawn on a canvas texture.
  const tex = useMemo(() => {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 1024;
    const ctx = c.getContext("2d");
    if (!ctx) return null;

    ctx.clearRect(0, 0, 1024, 1024);

    // copper gradient
    const grad = ctx.createLinearGradient(0, 0, 0, 1024);
    grad.addColorStop(0, "#F1C9A4");
    grad.addColorStop(0.4, "#E8A876");
    grad.addColorStop(0.75, "#C77B3F");
    grad.addColorStop(1, "#8C5A2B");

    // arrow / checkmark
    ctx.save();
    ctx.translate(512, 360);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -260);
    ctx.lineTo(90, 200);
    ctx.lineTo(20, 160);
    ctx.lineTo(-60, 240);
    ctx.lineTo(-150, 80);
    ctx.lineTo(-40, 60);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // SPARK wordmark
    ctx.fillStyle = "#F5F1EA";
    ctx.font = "600 130px 'Space Grotesk', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.globalAlpha = 0.88;
    ctx.fillText("SPARK", 512, 720);

    // icon row stub
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = grad;
    ctx.lineWidth = 4;
    for (let i = 0; i < 5; i++) {
      const x = 220 + i * 145;
      ctx.beginPath();
      ctx.arc(x, 870, 28, 0, Math.PI * 2);
      ctx.stroke();
    }

    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);

  return (
    <meshStandardMaterial
      map={tex ?? undefined}
      transparent
      alphaTest={0.02}
      roughness={0.32}
      metalness={0.55}
      emissive={"#3a1f0c"}
      emissiveIntensity={0.18}
    />
  );
}

/* --------------------------- Metallic sheen --------------------------- */

function SheenSweep({ planeW, planeH }: { planeW: number; planeH: number }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  useFrame(({ clock }) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = clock.elapsedTime;
  });

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color("#f1c9a4") },
    }),
    []
  );

  return (
    <mesh position={[0, 0, 0.02]}>
      <planeGeometry args={[planeW, planeH, 1, 1]} />
      <shaderMaterial
        ref={matRef}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={`
          varying vec2 vUv;
          void main(){
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
          }
        `}
        fragmentShader={`
          uniform float uTime;
          uniform vec3 uColor;
          varying vec2 vUv;
          void main(){
            float t = mod(uTime * 0.18, 1.6) - 0.3;
            float band = smoothstep(0.0, 0.04, vUv.x - t) * (1.0 - smoothstep(0.04, 0.12, vUv.x - t));
            float feather = smoothstep(0.0, 1.0, vUv.y) * (1.0 - smoothstep(0.0, 1.0, vUv.y));
            gl_FragColor = vec4(uColor, band * 0.5 * feather);
          }
        `}
      />
    </mesh>
  );
}

/* --------------------------- Volumetric cone -------------------------- */

function LightCone() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    const m = ref.current.material as THREE.ShaderMaterial;
    m.uniforms.uTime.value = t;
  });

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color("#e8a876") },
    }),
    []
  );

  return (
    <mesh ref={ref} position={[0, 2.6, -0.6]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[2.4, 5.6, 48, 1, true]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={`
          varying vec2 vUv;
          void main(){
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
          }
        `}
        fragmentShader={`
          uniform float uTime;
          uniform vec3 uColor;
          varying vec2 vUv;
          void main(){
            float vert = smoothstep(0.0, 1.0, vUv.y);
            float radial = smoothstep(0.0, 0.5, vUv.x) * (1.0 - smoothstep(0.5, 1.0, vUv.x));
            float flicker = 0.92 + 0.08 * sin(uTime * 2.0);
            float a = vert * radial * 0.18 * flicker;
            gl_FragColor = vec4(uColor, a);
          }
        `}
      />
    </mesh>
  );
}

/* ----------------------------- Dust motes ----------------------------- */

function FloatingDust({ count = 60 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 8;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 5;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 3;
    }
    return arr;
  }, [count]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.elapsedTime * 0.02;
    const arr = (ref.current.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += Math.sin(clock.elapsedTime * 0.4 + i) * 0.0008;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          array={positions}
          count={positions.length / 3}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.025}
        color={"#f1c9a4"}
        transparent
        opacity={0.55}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}
