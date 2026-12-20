// V3: animated-collage version (cut-outs that move, trackers, counters, coloured paper), same voice & timing.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Backdrop, Card, Layer, PAL, Stamp, Tag, Telegram, Title} from './kit';
import {
  Bars, Clock, Counter, Cutout, Dimension, Gulls, Newspaper, Notes, OldTV, RadioWaves, RisingWater, Shake, Ship, Sky, TallPan, Thermo, Tracker, Waves,
} from './anim';
import {HullDiagram, Reel, Route, SceneDef} from './Titanic';

const SEA = ['#5E93A6', '#3F7489', '#2A5568'];
const NIGHT_SEA = ['#2B4656', '#1D3442', '#13232E'];
const knots = (t: number) => `${(21 + Math.sin(t * 3) * 0.4).toFixed(1)} KN`;

const Paper: React.FC<{c: string}> = ({c}) => <Backdrop color={c} />;

const S3: SceneDef[] = [
  // 1 They called it unsinkable. — ship sails in front of the title, tracker locked on
  {cam: {z0: 0, z1: 120}, body: (<>
    <Layer depth={-500}><Sky /></Layer>
    <Layer depth={-200}><Gulls n={6} y={14} seed="a" /></Layer>
    <Layer depth={0}><Title text="Titanic" y={36} size={250} delay={-0.4} /></Layer>
    <Layer depth={60}><Waves top={60} colors={SEA} /></Layer>
    <Layer depth={80}><Ship x0={30} x1={58} y={56} w={96} dur={90}>
      <Tracker x={52} y={55} w={1000} h={560} label="RMS TITANIC" read={knots} delay={0.5} />
    </Ship></Layer>
    <Layer depth={120}><Waves top={70} colors={['#2A5568']} amp={12} /></Layer>
    <Layer depth={240}><Tag text="“Unsinkable”" x={30} y={21} delay={0.7} size={60} rot={-4} /></Layer>
  </>)},
  // 2 In 1912, the largest ship ever built — year counts up, live photo
  {cam: {z0: 0, z1: 160}, body: (<>
    <Paper c="#E7B86A" />
    <Layer depth={60}><Card src="img/ship.jpg" x={50} y={53} w={94} rot={-2} ratio={0.72} move={1} /></Layer>
    <Layer depth={200}><Counter to={1912} y={18} size={230} dur={1.0} plain /></Layer>
    <Layer depth={260}><Tag text="Largest ship ever built" x={50} y={72} delay={0.9} size={46} /></Layer>
  </>)},
  // 3 269 m of steel built in Belfast — dimension line under the cut-out
  {cam: {z0: 0, z1: 140}, body: (<>
    <Backdrop src="img/build.jpg" pos="40% 50%" move={-1} dim={0.2} />
    <Layer depth={120}><Cutout src="cut/ship.png" x={50} y={50} w={96} enter="rise" delay={0.05} /></Layer>
    <Layer depth={160}><Dimension x0={4} x1={96} y={67} delay={0.5} label="BOW TO STERN" /></Layer>
    <Layer depth={200}><Counter to={269} suffix=" m" y={22} size={240} delay={0.4} dur={1.3} /></Layer>
    <Layer depth={260}><Tag text="Built in Belfast" x={50} y={35} delay={1.3} /></Layer>
  </>)},
  // 4 April 10th, Southampton -> New York — route drawn on blue paper
  {cam: {z0: 0, z1: 130}, body: (<>
    <Paper c="#9CCBDB" />
    <Layer depth={40}><Waves top={44} colors={['#7FB2C5', '#6AA0B5']} amp={10} /></Layer>
    <Layer depth={120}><Route delay={0.5} /></Layer>
    <Layer depth={150}><Ship x0={16} x1={70} y={56} w={56} dur={80} delay={0.3} /></Layer>
    <Layer depth={220}><Title text="April 10" y={16} size={190} delay={0.1} /></Layer>
  </>)},
  // 5 More than 2,200 people on board — counter + people cut-outs
  {cam: {z0: 0, z1: 180}, body: (<>
    <Backdrop src="img/promenade.jpg" dim={0.25} move={1} />
    <Layer depth={160}><Counter to={2200} suffix="+" y={24} size={250} delay={0.1} dur={1.4} /></Layer>
    <Layer depth={220}><Cutout src="cut/newsboy.png" x={50} y={64} w={90} enter="rise" delay={0.4} drift={-12} /></Layer>
    <Layer depth={260}><Tag text="People on board" x={50} y={38} delay={0.8} /></Layer>
  </>)},
  // 6 millionaires in 1st class, families in 3rd
  {cam: {z0: 0, z1: 140}, body: (<>
    <Paper c="#C9D6C0" />
    <Layer depth={60}><Card src="img/staircase.jpg" x={36} y={28} w={66} rot={-4} ratio={0.78} anim="slideL" delay={0.05} move={1} /></Layer>
    <Layer depth={140}><Tag text="1st class" x={22} y={10} delay={0.4} rot={-5} /></Layer>
    <Layer depth={160}><Cutout src="cut/children.png" x={68} y={67} w={60} enter="rise" delay={1.2} rot={3} /></Layer>
    <Layer depth={200}><Tag text="3rd class" x={80} y={50} delay={1.6} rot={5} /></Layer>
    <Layer depth={120}><Telegram header="PASSENGER LIST" x={30} y={62} w={56} rot={-2} delay={0.9} cps={60} lines={['1ST ..... 324', '2ND ..... 284', '3RD ..... 709']} /></Layer>
  </>)},
  // 7 lifeboats for barely half — racing bars
  {cam: {z0: 0, z1: 150}, body: (<>
    <Backdrop src="img/lifeboat.jpg" tone="night" dim={0.5} move={-1} />
    <Layer depth={180}><Title text="Barely half" y={20} size={200} delay={0.1} /></Layer>
    <Layer depth={140}><AbsoluteFill style={{top: 220}}><Bars delay={0.5} /></AbsoluteFill></Layer>
  </>)},
  // 8 ice warnings — captain cut-out, radio pulses, telegram typing
  {cam: {z0: 0, z1: 150}, sfx: [{src: 'sfx/type.wav', at: 0.6, vol: 0.4}, {src: 'sfx/type.wav', at: 1.3, vol: 0.4}, {src: 'sfx/type.wav', at: 2.0, vol: 0.4}], body: (<>
    <Paper c="#E0A988" />
    <Layer depth={40}><RadioWaves x={72} y={14} /></Layer>
    <Layer depth={80}><Cutout src="cut/captain.png" x={34} y={28} w={58} enter="rise" rot={-3} grow={[1, 1.08, 3]} /></Layer>
    <Layer depth={150}><Telegram header="S.S. CARONIA → TITANIC" x={52} y={66} w={88} rot={2} delay={0.4} cps={50}
      lines={['WESTBOUND STEAMERS REPORT', 'BERGS, GROWLERS AND FIELD', 'ICE IN 42 N, 49 TO 51 W.']} /></Layer>
    <Layer depth={230}><Tag text="Ice warnings" x={72} y={42} delay={0.8} rot={4} /></Layer>
  </>)},
  // 9 April 14th, 11:40pm — clock hands sweep
  {cam: {z0: 0, z1: 160}, sfx: [{src: 'sfx/tick.wav', at: 0.2}, {src: 'sfx/tick.wav', at: 0.7}, {src: 'sfx/tick.wav', at: 1.2}, {src: 'sfx/tick.wav', at: 1.7}], body: (<>
    <Layer depth={-500}><Sky top="#0E1A26" bottom="#2B4656" night /></Layer>
    <Layer depth={100}><Clock h={11} m={40} y={46} size={600} /></Layer>
    <Layer depth={180}><Title text="11:40 PM" y={16} size={200} style="night" delay={0.1} /></Layer>
    <Layer depth={240}><Tag text="April 14, 1912" x={50} y={72} delay={0.5} /></Layer>
  </>)},
  // 10 Iceberg, right ahead! — berg grows out of the dark, distance counts down
  {cam: {z0: 0, z1: 200}, sfx: [{src: 'sfx/bell.wav', at: 0.6, vol: 0.8}, {src: 'sfx/bell.wav', at: 1.0, vol: 0.7}, {src: 'sfx/bell.wav', at: 1.4, vol: 0.6}], body: (<>
    <Layer depth={-500}><Sky top="#0E1A26" bottom="#2B4656" night /></Layer>
    <Layer depth={60}><Cutout src="cut/iceberg.png" x={50} y={54} w={100} enter="none" tone="grayscale(1) brightness(1.2) contrast(1.1)" outline={false}
      grow={[0.35, 1.15, 3.2]}>
      <Tracker x={50} y={50} w={1000} h={340} label="ICEBERG" read={(t) => `${Math.max(0, Math.round(500 - t * 160))} m`} delay={0.3} color="#E0452B" />
    </Cutout></Layer>
    <Layer depth={80}><Waves top={60} colors={NIGHT_SEA} /></Layer>
    <Layer depth={200}><Title text="Iceberg, right ahead!" y={22} size={170} style="night" delay={1.2} /></Layer>
  </>)},
  // 11 Too late — ship slides into the berg, impact shake
  {cam: {z0: 0, z1: 140}, sfx: [{src: 'sfx/boom.wav', at: 0.9, vol: 0.9}], body: (<>
    <Shake at={0.9} amp={30}>
      <Layer depth={-500}><Sky top="#0E1A26" bottom="#2B4656" night /></Layer>
      <Layer depth={40}><Cutout src="cut/iceberg.png" x={78} y={52} w={80} enter="none" tone="grayscale(1) brightness(1.2)" outline={false} /></Layer>
      <Layer depth={60}><Ship x0={-10} x1={40} y={56} w={90} dur={30} tone="grayscale(1) brightness(.85) contrast(1.2)" smoke /></Layer>
      <Layer depth={90}><Waves top={63} colors={NIGHT_SEA} /></Layer>
      <Layer depth={220}><Title text="Too late" y={18} size={220} delay={0.05} /></Layer>
      <Layer depth={260}><Tag text="Starboard side" x={60} y={30} delay={1.3} rot={3} /></Layer>
    </Shake>
  </>)},
  // 12 Five compartments flood
  {cam: {z0: 0, z1: 100}, body: (<>
    <Paper c="#EDE3CF" />
    <Layer depth={80}><HullDiagram delay={0.2} /></Layer>
    <Layer depth={200}><Title text="5 flooded" y={22} size={200} delay={0.1} /></Layer>
    <Layer depth={240}><Tag text="Max survivable: 4" x={50} y={70} delay={2.0} /></Layer>
  </>)},
  // 13 designer knows. Doomed. — water rises over the plans
  {cam: {z0: 0, z1: 160}, body: (<>
    <Backdrop src="img/build.jpg" tone="bw" dim={0.2} move={1} />
    <Layer depth={160}><Tag text="Designer: Thomas Andrews" x={50} y={20} delay={0.3} size={42} /></Layer>
    <Layer depth={100}><RisingWater from={100} to={52} delay={0.4} dur={2.2} /></Layer>
    <Layer depth={260}><Stamp text="Doomed" y={42} size={160} delay={1.4} /></Layer>
  </>)},
  // 14 lifeboats leave half empty — 12 / 40
  {cam: {z0: 0, z1: 170}, body: (<>
    <Backdrop src="img/lifeboat.jpg" tone="night" dim={0.35} move={1} />
    <Layer depth={80}><Waves top={78} colors={NIGHT_SEA} amp={10} /></Layer>
    <Layer depth={180}><Title text="Half empty" y={20} size={200} delay={0.2} /></Layer>
    <Layer depth={220}><Counter to={12} suffix=" / 40" y={42} size={180} delay={0.6} dur={0.9} /></Layer>
    <Layer depth={240}><Tag text="Lifeboat 1" x={50} y={53} delay={0.9} /></Layer>
  </>)},
  // 15 the band keeps playing — notes float up
  {cam: {z0: 0, z1: 150}, body: (<>
    <Backdrop src="img/promenade.jpg" tone="night" dim={0.35} move={-1} />
    <Layer depth={120}><Notes /></Layer>
    <Layer depth={180}><Title text="The band played on" y={26} size={170} delay={0.2} /></Layer>
  </>)},
  // 16 2:20am, breaks in two — camera travels down the illustration
  {cam: {z0: 0, z1: 120}, sfx: [{src: 'sfx/boom.wav', at: 1.6, vol: 1}], body: (<>
    <Shake at={1.6} amp={22}>
      <Layer depth={-200}><TallPan src="img/sinking.jpg" ratio={2200 / 1477} dur={140} /></Layer>
      <Layer depth={180}><Title text="2:20 AM" y={14} size={220} delay={0.1} /></Layer>
      <Layer depth={240}><Tag text="Broke in two" x={66} y={26} delay={1.5} rot={4} /></Layer>
    </Shake>
  </>)},
  // 17 −2°C. 1,500 die — thermometer drops, counter
  {cam: {z0: 0, z1: 150}, body: (<>
    <Backdrop src="img/icesea.jpg" tone="night" dim={0.45} move={1} />
    <Layer depth={120}><Thermo to={-2} x={80} y={40} delay={0.1} /></Layer>
    <Layer depth={160}><Title text="−2°C" x={38} y={24} size={210} style="night" delay={0.05} /></Layer>
    <Layer depth={200}><Counter to={1500} suffix="+" y={64} size={250} delay={2.0} dur={1.6} /></Layer>
    <Layer depth={260}><Tag text="Lives lost" x={50} y={75} delay={2.6} /></Layer>
  </>)},
  // 18 Carpathia rescues ≈700 — dawn sky, live photos
  {cam: {z0: 0, z1: 150}, body: (<>
    <Layer depth={-500}><Sky top="#F2B98A" bottom="#F6E3C2" /></Layer>
    <Layer depth={50}><Card src="img/carpathia.jpg" x={50} y={36} w={92} rot={-2} ratio={0.62} move={1} /></Layer>
    <Layer depth={140}><Card src="img/carp_deck.jpg" x={62} y={64} w={62} rot={5} frame="polaroid" delay={0.9} anim="drop" ratio={0.72} caption="Aboard the Carpathia" move={-1} /></Layer>
    <Layer depth={200}><Title text="Carpathia" y={10} size={130} style="serif" delay={0.2} /></Layer>
    <Layer depth={260}><Counter to={700} prefix="≈" y={55} size={150} delay={1.4} dur={1.0} /></Layer>
  </>)},
  // 19 new laws — newspaper spins in, newsboy, then the rules
  {cam: {z0: 0, z1: 120}, body: (<>
    <Paper c="#D9CBAE" />
    <Layer depth={60}><Newspaper headline="TITANIC SINKS" sub="1,500 LOST · LAWS TO CHANGE" date="APRIL 16, 1912" photo="img/ship.jpg" y={32} /></Layer>
    <Layer depth={140}><Telegram header="SOLAS CONVENTION · 1914" x={50} y={74} w={88} rot={-2} delay={2.6} cps={40}
      lines={['LIFEBOATS FOR EVERYONE', 'RADIO WATCH 24 HOURS', 'ATLANTIC ICE PATROL']} /></Layer>
  </>)},
  // 20 Follow — old TV playing the wreck
  {cam: {z0: 0, z1: 120}, body: (<>
    <Paper c="#E7B86A" />
    <Layer depth={60}><OldTV src="img/wreck.jpg" y={52} w={90} tone="color" /></Layer>
    <Layer depth={240}><Stamp text="Follow" y={14} size={150} delay={0.3} /></Layer>
    <Layer depth={260}><Tag text="Next: an untold story" x={50} y={26} delay={0.8} /></Layer>
  </>)},
];

export const TitanicAnim: React.FC = () => <Reel scenes={S3} />;
