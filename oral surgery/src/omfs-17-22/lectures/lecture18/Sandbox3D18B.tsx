import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeSandboxViewport, CameraPreset } from '../../components/three/ThreeSandboxViewport';
import { createBoneTrabecularTexture } from '../../components/three/proceduralTextures';

type TmjProcedure = 'injection' | 'arthrocentesis' | 'arthroscopy' | 'arthroplasty' | 'tjr';

interface Props {
  isDark: boolean;
}

const PROC_NOTES: Record<TmjProcedure, { tag: string; title: string; detail: string }> = {
  injection: {
    tag: 'Minimally Invasive · Dual Compartment',
    title: 'Superior vs Inferior Space Intra-Articular Injection',
    detail: 'The disk divides the TMJ into unconnected superior & inferior cavities. Inferior or simultaneous dual-space injection yields superior pain & opening relief.',
  },
  arthrocentesis: {
    tag: 'Minimally Invasive · ~200 mL Lactated Ringer',
    title: 'Double-Needle TMJ Arthrocentesis',
    detail: '1st needle distends superior joint space (eliminating "suction cup" negative pressure & stretching capsule); 2nd needle performs 200 mL lavage.',
  },
  arthroscopy: {
    tag: 'Minimally Invasive · 2-Cannula Portals',
    title: 'Diagnostic & Operative TMJ Arthroscopy',
    detail: 'One cannula houses the arthroscope to inspect glenoid fossa and superior disk surface; second cannula introduces instruments for lysis of adhesions.',
  },
  arthroplasty: {
    tag: 'Invasive Open Surgery · Periauricular Approach',
    title: 'Arthroplasty & Discectomy with Autogenous Graft',
    detail: 'Reshapes osteophytes/erosions; discectomy with autogenous dermis/temporalis graft lowers crepitus and improves pain & chewing vs alloplastic grafts.',
  },
  tjr: {
    tag: 'End-Stage TMJ · Form & Function',
    title: 'Total Alloplastic Titanium Joint Replacement',
    detail: 'Custom/stock titanium fossa + screw-fixed condylar component indicated for ankylosis, failed grafts, or severe inflammatory mutilation.',
  },
};

const PRESETS: CameraPreset[] = [
  { id: 'lat', label: 'Lateral Surgical', position: [0.6, 1.4, 6.2], target: [0, 0.2, 0] },
  { id: 'front', label: 'Coronal Ports', position: [5.5, 1.6, 2.2], target: [0, 0.2, 0] },
  { id: 'top', label: 'Fossa View', position: [0.5, 5.2, 3.2], target: [0, 0.2, 0] },
];

export const Sandbox3D18B: React.FC<Props> = ({ isDark }) => {
  const [proc, setProc] = useState<TmjProcedure>('arthrocentesis');
  const [dualSpace, setDualSpace] = useState(true);
  const [lavagePct, setLavagePct] = useState(0.65);

  const stateRef = useRef({ proc, dualSpace, lavagePct });
  stateRef.current = { proc, dualSpace, lavagePct };

  return (
    <ThreeSandboxViewport
      title="18B · TMJ Minimally Invasive & Surgical Reconstruction Suite"
      subtitle="Switch between compartment injections, double-needle arthrocentesis, dual-cannula arthroscopy, dermis graft arthroplasty, and titanium TJR."
      presets={PRESETS}
      defaultCamera={{ position: [0.6, 1.4, 6.2], target: [0, 0.2, 0] }}
      isDark={isDark}
      continuousAnimation={true}
      activeAnnotation={PROC_NOTES[proc]}
      onSetup={({ scene }) => {
        const root = new THREE.Group();
        scene.add(root);

        const boneTex = createBoneTrabecularTexture('#E8DCC5', '#C7B697');
        const boneMat = new THREE.MeshStandardMaterial({
          map: boneTex,
          roughness: 0.58,
          transparent: true,
          opacity: 0.78,
        });

        // Fossa arch
        const fossa = new THREE.Mesh(
          new THREE.BoxGeometry(3.2, 0.65, 1.4),
          boneMat
        );
        fossa.position.set(0, 1.35, 0);
        root.add(fossa);

        // Condyle + Ramus
        const nativeCondyle = new THREE.Group();
        const ramus = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.1, 0.9), boneMat);
        ramus.position.set(-0.2, -0.85, 0);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 20), boneMat);
        head.scale.set(1.0, 0.85, 1.3);
        head.position.set(-0.2, 0.35, 0);
        nativeCondyle.add(ramus, head);
        root.add(nativeCondyle);

        // Disk (hidden or replaced in arthroplasty/TJR)
        const diskMat = new THREE.MeshPhysicalMaterial({
          color: 0xdbeafe,
          roughness: 0.25,
          clearcoat: 0.6,
          transparent: true,
          opacity: 0.88,
        });
        const diskMesh = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 1.15), diskMat);
        diskMesh.position.set(-0.1, 0.88, 0);
        root.add(diskMesh);

        // Dermis Autogenous Graft (for Arthroplasty)
        const graftMat = new THREE.MeshStandardMaterial({ color: 0xf4a29e, roughness: 0.65 });
        const dermisGraft = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.18, 1.1), graftMat);
        dermisGraft.position.set(-0.1, 0.88, 0);
        root.add(dermisGraft);

        // Superior & Inferior Joint Compartment Fluid Cushions
        const fluidMat = new THREE.MeshPhysicalMaterial({
          color: 0x38bdf8,
          roughness: 0.12,
          transparent: true,
          opacity: 0.42,
        });
        const supFluid = new THREE.Mesh(new THREE.SphereGeometry(0.62, 22, 18), fluidMat);
        supFluid.scale.set(1.35, 0.32, 0.95);
        supFluid.position.set(-0.1, 1.05, 0);

        const infFluid = new THREE.Mesh(new THREE.SphereGeometry(0.5, 22, 18), fluidMat);
        infFluid.scale.set(1.15, 0.28, 0.85);
        infFluid.position.set(-0.15, 0.7, 0);
        root.add(supFluid, infFluid);

        // Needles / Cannulas
        const steelMat = new THREE.MeshPhysicalMaterial({
          color: 0xd9e1ec,
          metalness: 0.92,
          roughness: 0.16,
        });
        const hubMat = new THREE.MeshStandardMaterial({ color: 0x1b3a8c, roughness: 0.35 });

        const makeNeedle = (x: number, y: number, z: number, rx: number, rz: number, rad = 0.035) => {
          const g = new THREE.Group();
          const shaft = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 2.2, 12), steelMat);
          shaft.rotation.x = Math.PI / 2;
          shaft.position.z = 1.1;
          const hub = new THREE.Mesh(new THREE.CylinderGeometry(rad * 2.4, rad * 2.0, 0.35, 14), hubMat);
          hub.rotation.x = Math.PI / 2;
          hub.position.z = 2.25;
          g.add(shaft, hub);
          g.position.set(x, y, z);
          g.rotation.set(rx, 0, rz);
          return g;
        };

        const needle1 = makeNeedle(-0.55, 1.05, 0.35, -0.1, 0.15, 0.032);
        const needle2 = makeNeedle(0.35, 1.05, 0.35, -0.1, -0.18, 0.032);
        const infNeedle = makeNeedle(-0.2, 0.72, 0.35, 0.06, 0, 0.03);
        const scopeCannula = makeNeedle(-0.6, 1.04, 0.3, -0.08, 0.16, 0.068);
        const instrCannula = makeNeedle(0.42, 1.04, 0.3, -0.08, -0.2, 0.062);

        root.add(needle1, needle2, infNeedle, scopeCannula, instrCannula);

        // Lavage outflow droplets
        const dropCount = 14;
        const dropGeo = new THREE.SphereGeometry(0.04, 8, 8);
        const dropMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
        const drops = new THREE.InstancedMesh(dropGeo, dropMat, dropCount);
        drops.frustumCulled = false;
        root.add(drops);

        // Total Alloplastic Titanium Joint Prosthesis (TJR)
        const tjrGroup = new THREE.Group();
        const uhmwpeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
        const tiMat = new THREE.MeshPhysicalMaterial({
          color: 0xb8c4d4,
          metalness: 0.94,
          roughness: 0.18,
          anisotropy: 0.75,
        });
        const goldScrewMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, metalness: 0.92, roughness: 0.2 });

        const fossaProsthesis = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.26, 1.25), uhmwpeMat);
        fossaProsthesis.position.set(-0.15, 0.98, 0);
        const tiPlate = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.95, 0.16), tiMat);
        tiPlate.position.set(-0.2, -0.82, 0.48);
        const tiCondyle = new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 20), tiMat);
        tiCondyle.position.set(-0.2, 0.35, 0.18);
        tjrGroup.add(fossaProsthesis, tiPlate, tiCondyle);

        for (let s = 0; s < 4; s++) {
          const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.25, 12), goldScrewMat);
          screw.rotation.x = Math.PI / 2;
          screw.position.set(-0.2, -0.35 - s * 0.4, 0.56);
          tjrGroup.add(screw);
        }
        root.add(tjrGroup);

        const dummy = new THREE.Object3D();

        return {
          onFrame: (elapsed) => {
            const st = stateRef.current;

            diskMesh.visible = st.proc === 'injection' || st.proc === 'arthrocentesis' || st.proc === 'arthroscopy';
            dermisGraft.visible = st.proc === 'arthroplasty';
            tjrGroup.visible = st.proc === 'tjr';
            head.visible = st.proc !== 'tjr';

            supFluid.visible = st.proc === 'injection' || st.proc === 'arthrocentesis';
            infFluid.visible = st.proc === 'injection' && st.dualSpace;

            if (st.proc === 'arthrocentesis') {
              const distend = 0.8 + st.lavagePct * 0.65;
              supFluid.scale.set(1.35, 0.28 * distend, 0.95);
            } else {
              supFluid.scale.set(1.35, 0.28, 0.95);
            }

            needle1.visible = st.proc === 'injection' || st.proc === 'arthrocentesis';
            needle2.visible = st.proc === 'arthrocentesis';
            infNeedle.visible = st.proc === 'injection' && st.dualSpace;
            scopeCannula.visible = st.proc === 'arthroscopy';
            instrCannula.visible = st.proc === 'arthroscopy';

            drops.visible = st.proc === 'arthrocentesis' && st.lavagePct > 0.1;
            if (drops.visible) {
              for (let i = 0; i < dropCount; i++) {
                const t = ((elapsed * (0.6 + st.lavagePct) + i / dropCount) % 1);
                dummy.position.set(0.42 + t * 0.45, 0.95 - t * t * 1.4, 2.3 + t * 0.4);
                dummy.scale.setScalar(1 - t * 0.4);
                dummy.updateMatrix();
                drops.setMatrixAt(i, dummy.matrix);
              }
              drops.instanceMatrix.needsUpdate = true;
            }
          },
          dispose: () => {
            boneTex.dispose();
          },
        };
      }}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['injection', 'Intra-Articular Injection'],
              ['arthrocentesis', 'Arthrocentesis (200 mL)'],
              ['arthroscopy', 'Dual-Cannula Arthroscopy'],
              ['arthroplasty', 'Arthroplasty + Dermis Graft'],
              ['tjr', 'Total Joint Replacement'],
            ] as [TmjProcedure, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setProc(id)}
              className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                proc === id
                  ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'border-[#E6E8EC] bg-white text-[#0B1F4D] hover:border-[#C9A24B] dark:border-[#1E356D] dark:bg-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {proc === 'injection' && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E6E8EC] bg-white p-3 dark:border-[#1E356D] dark:bg-[#0B1F4D]">
            <span className="text-xs text-[#334155] dark:text-[#CBD5E1]">
              Compare superior-space-only vs dual superior + inferior cavity injection.
            </span>
            <button
              type="button"
              onClick={() => setDualSpace((v) => !v)}
              className="min-h-[36px] rounded-lg bg-[#1B3A8C] px-3 py-1.5 text-xs font-semibold text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]"
            >
              {dualSpace ? 'Dual Space Active (Superior + Inferior)' : 'Superior Space Only'}
            </button>
          </div>
        )}

        {proc === 'arthrocentesis' && (
          <label className="flex flex-col gap-1 text-xs font-medium text-[#0B1F4D] dark:text-[#FAF8F3]">
            <div className="flex justify-between">
              <span>Lactated Ringer Lavage & Joint Distension Pressure</span>
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
                {Math.round(lavagePct * 200)} mL / 200 mL
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={lavagePct}
              onChange={(e) => setLavagePct(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </label>
        )}
      </div>
    </ThreeSandboxViewport>
  );
};
