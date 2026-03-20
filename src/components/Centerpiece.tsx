import { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sparkles, Html, Float, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { useCommodity } from '../context/CommodityContext';

function CommodityOre() {
  const { activeCommodity } = useCommodity();
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Create a custom rough geometry
  const geometry = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(2, 4);
    
    // Displace vertices to make it look like a rock
    const posAttribute = geo.getAttribute('position');
    const vertex = new THREE.Vector3();
    for (let i = 0; i < posAttribute.count; i++) {
      vertex.fromBufferAttribute(posAttribute, i);
      // Add noise based on position
      const noise = Math.sin(vertex.x * 5) * Math.cos(vertex.y * 5) * Math.sin(vertex.z * 5);
      vertex.addScaledVector(vertex.normalize(), noise * 0.3);
      posAttribute.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.002;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
    }
  });

  const getMaterialProps = () => {
    switch (activeCommodity.id) {
      case 'URA':
        return { color: '#1a3300', emissive: '#00ff9d', emissiveIntensity: 0.4, roughness: 0.8, metalness: 0.2 };
      case 'XAU':
        return { color: '#ffcc00', emissive: '#000000', emissiveIntensity: 0, roughness: 0.15, metalness: 1 };
      case 'XAG':
        return { color: '#ffffff', emissive: '#000000', emissiveIntensity: 0, roughness: 0.1, metalness: 1 };
      case 'XPD':
        return { color: '#d4d4d4', emissive: '#000000', emissiveIntensity: 0, roughness: 0.25, metalness: 1 };
      case 'XPT':
        return { color: '#e5e4e2', emissive: '#000000', emissiveIntensity: 0, roughness: 0.2, metalness: 1 };
      case 'XCU':
        return { color: '#b87333', emissive: '#000000', emissiveIntensity: 0, roughness: 0.25, metalness: 1 };
      case 'WTI':
        return { color: '#050505', emissive: '#000000', emissiveIntensity: 0, roughness: 0.1, metalness: 0.8 }; // Shiny black for oil
      default:
        return { color: activeCommodity.color, emissive: '#000000', emissiveIntensity: 0, roughness: 0.5, metalness: 0.5 };
    }
  };

  const materialProps = getMaterialProps();

  return (
    <group>
      <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
        <mesh ref={meshRef} geometry={geometry} castShadow receiveShadow>
          <meshStandardMaterial 
            {...materialProps}
            wireframe={false}
          />
          
          {/* Inner glowing core effect - only for URA or specific ones */}
          {activeCommodity.id === 'URA' && (
            <mesh scale={0.95}>
              <icosahedronGeometry args={[2, 2]} />
              <meshBasicMaterial color="#ffcc00" transparent opacity={0.15} wireframe />
            </mesh>
          )}
        </mesh>
        
        {/* Holographic Label */}
        <Html position={[2.5, 1.5, 0]} center className="pointer-events-none">
          <div className="bg-[#0a0a0a]/80 backdrop-blur-md border p-3 rounded font-mono text-xs w-52 shadow-lg" style={{ borderColor: `${activeCommodity.color}80`, boxShadow: `0 0 15px ${activeCommodity.color}33` }}>
            <div className="font-bold mb-1 border-b pb-1" style={{ color: activeCommodity.color, borderColor: `${activeCommodity.color}4d` }}>
              {activeCommodity.id === 'URA' ? 'xU3O8 TOKEN' : activeCommodity.name.toUpperCase()}
            </div>

            {activeCommodity.id === 'URA' ? (
              <>
                <div className="flex justify-between items-baseline text-gray-300 mb-1">
                  <span>PRICE:</span>
                  <span className="text-white font-bold text-sm animate-pulse" style={{ color: activeCommodity.color }}>
                    {xu3o8Price !== null ? `$${xu3o8Price.toFixed(4)}` : '...'}
                  </span>
                </div>
                <div className="flex justify-between text-gray-300 mt-1 pt-1 border-t border-[#222222]">
                  <span>SPOT REF:</span>
                  <span style={{ color: activeCommodity.color }}>${activeCommodity.basePrice.toFixed(2)}</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between text-gray-300">
                  <span>STATE:</span>
                  <span className="text-white">{activeCommodity.id === 'WTI' ? 'LIQUID' : 'PHYSICAL'}</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>PURITY:</span>
                  <span className="text-white">&gt;99.9%</span>
                </div>
                <div className="flex justify-between text-gray-300 mt-1 pt-1 border-t border-[#222222]">
                  <span>SPOT REF:</span>
                  <span className="animate-pulse" style={{ color: activeCommodity.color }}>${activeCommodity.basePrice.toFixed(2)}</span>
                </div>
              </>
            )}
          </div>
        </Html>
      </Float>

      {/* Radiation/Sparkle Particles */}
      <Sparkles 
        count={activeCommodity.id === 'URA' ? 150 : 50} 
        scale={8} 
        size={2} 
        speed={0.4} 
        opacity={0.5} 
        color={activeCommodity.color} 
      />
      {activeCommodity.id === 'URA' && (
        <Sparkles 
          count={50} 
          scale={10} 
          size={4} 
          speed={0.2} 
          opacity={0.2} 
          color="#ffcc00" 
        />
      )}
    </group>
  );
}

export default function Centerpiece() {
  const { activeCommodity } = useCommodity();
  const [xu3o8Price, setXu3o8Price] = useState<number | null>(null);

  useEffect(() => {
    if (activeCommodity.id !== 'URA') return;
    async function load() {
      try {
        const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=uranium&vs_currencies=usd');
        if (!res.ok) return;
        const data = await res.json();
        setXu3o8Price(data?.uranium?.usd ?? null);
      } catch {}
    }
    load();
  }, [activeCommodity.id]);

  return (
    <div className="w-full h-full relative" style={{ backgroundImage: `radial-gradient(circle at center, ${activeCommodity.color}0d 0%, transparent 70%)` }}>
      {/* Background grid */}
      <div 
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, ${activeCommodity.color} 1px, transparent 1px),
            linear-gradient(to bottom, ${activeCommodity.color} 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          perspective: '1000px',
          transform: 'rotateX(60deg) scale(2) translateY(20%)',
          transformOrigin: 'bottom center',
        }}
      />

      <Canvas camera={{ position: [0, 0, 8], fov: 45 }} shadows>
        <color attach="background" args={['#0a0a0a']} />
        <fog attach="fog" args={['#0a0a0a', 5, 15]} />
        
        <ambientLight intensity={0.2} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow color={activeCommodity.color} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#ffffff" />
        
        <Environment preset="city" />
        
        <CommodityOre />
        
        <ContactShadows position={[0, -3.5, 0]} opacity={0.4} scale={10} blur={2} far={4} color={activeCommodity.color} />
        
        <OrbitControls 
          enablePan={false}
          enableZoom={true}
          minDistance={4}
          maxDistance={12}
          autoRotate={false}
          maxPolarAngle={Math.PI / 1.5}
          minPolarAngle={Math.PI / 3}
        />
      </Canvas>

      {/* Overlay UI */}
      <div className="absolute top-6 left-6 pointer-events-none">
        <div className="font-mono text-xs opacity-50 mb-1" style={{ color: activeCommodity.color }}>TARGET LOCK: ACQUIRED</div>
        <div className="font-mono text-[10px] text-gray-500">COORD: 34.0522° N, 118.2437° W</div>
      </div>
      
      <div className="absolute bottom-6 right-6 pointer-events-none text-right">
        {activeCommodity.id === 'URA' ? (
          <>
            <div className="font-mono text-xs text-[#ffcc00] opacity-50 mb-1 animate-pulse">RADIATION DETECTED</div>
            <div className="font-mono text-[10px] text-gray-500">0.14 μSv/h (SAFE)</div>
          </>
        ) : (
          <>
            <div className="font-mono text-xs opacity-50 mb-1 animate-pulse" style={{ color: activeCommodity.color }}>MARKET STATUS</div>
            <div className="font-mono text-[10px] text-gray-500">OPEN / LIQUID</div>
          </>
        )}
      </div>
    </div>
  );
}
