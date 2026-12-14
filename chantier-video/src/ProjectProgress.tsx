import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import type { ProjectProgressProps } from './types';
import { normalizeProject } from './engine/normalize';
import { getLayout } from './engine/layout';
import { SCENES, audioCues, scene, windowed } from './engine/timing';
import { palette } from './styles/theme';
import { IsometricSite } from './components/IsometricSite';
import { WorkList } from './components/WorkList';
import { PhotoCards } from './components/PhotoCards';
import { IssuesPanel } from './components/IssuesPanel';
import { NextStepsTimeline } from './components/NextStepsTimeline';
import { IntroTitle } from './scenes/IntroTitle';
import { Overview } from './scenes/Overview';
import { Outro } from './scenes/Outro';
import { TopBar } from './scenes/TopBar';

/** Chemins : URL absolue conservée, sinon fichier du dossier public/. */
export const resolveAsset = (src: string) => (/^(https?:|data:|blob:)/.test(src) ? src : staticFile(src.replace(/^\.?\//, '')));

/**
 * Composition principale. L'orientation est déduite des dimensions :
 * la même donnée produit la version 16:9 ou 9:16.
 */
export const ProjectProgress: React.FC<ProjectProgressProps> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const project = useMemo(() => normalizeProject(data), [data]);
  const layout = useMemo(() => getLayout(height > width ? 'portrait' : 'landscape'), [width, height]);
  const portrait = layout.orientation === 'portrait';
  const cues = useMemo(() => audioCues(project), [project]);

  const sideScrim = windowed(t, 12.2, 22, 0.6, 0.5) + windowed(t, 29.2, 35, 0.6, 0.5);
  const fr = (s: number) => Math.round(s * fps);

  return (
    <AbsoluteFill style={{ backgroundColor: palette.night, fontFamily: project.brand.fontFamily, color: palette.paper, overflow: 'hidden' }}>
      <IsometricSite project={project} t={t} layout={layout} />
      {sideScrim > 0 && (
        <AbsoluteFill
          style={{
            background: portrait
              ? 'linear-gradient(180deg, rgba(11,23,48,0) 44%, rgba(11,23,48,0.88) 58%)'
              : 'linear-gradient(90deg, rgba(11,23,48,0) 42%, rgba(11,23,48,0.82) 58%)',
            opacity: Math.min(1, sideScrim),
          }}
        />
      )}
      <TopBar project={project} t={t} layout={layout} />

      {SCENES.map((s) => (
        <Sequence key={s.id} name={s.title} from={fr(s.start)} durationInFrames={fr(s.duration)} layout="none">
          {s.id === 'intro' && <IntroTitle project={project} t={t} layout={layout} />}
          {s.id === 'project-overview' && <Overview project={project} t={t} layout={layout} />}
          {s.id === 'completed-works' && <WorkList project={project} t={t} layout={layout} />}
          {s.id === 'site-photos' && <PhotoCards project={project} t={t} layout={layout} resolve={resolveAsset} />}
          {s.id === 'issues' && <IssuesPanel project={project} t={t} layout={layout} />}
          {s.id === 'next-steps' && <NextStepsTimeline project={project} t={t} layout={layout} />}
          {s.id === 'outro' && <Outro project={project} t={t} layout={layout} resolve={resolveAsset} />}
        </Sequence>
      ))}

      {/* ---- Son : uniquement si des fichiers sont fournis dans data.audio ---- */}
      {project.audio.music && <Audio src={resolveAsset(project.audio.music)} volume={(f) => project.audio.musicVolume * Math.min(1, f / fps, (scene('outro').start + 4 - f / fps) / 1.5)} />}
      {project.audio.voiceover && <Audio src={resolveAsset(project.audio.voiceover)} />}
      {project.audio.whoosh && cues.whoosh.map((c, i) => (
        <Sequence key={`w${i}`} from={fr(c)} durationInFrames={fr(1.5)} layout="none"><Audio src={resolveAsset(project.audio.whoosh!)} volume={0.5} /></Sequence>
      ))}
      {project.audio.click && cues.click.map((c, i) => (
        <Sequence key={`c${i}`} from={fr(c)} durationInFrames={fr(1)} layout="none"><Audio src={resolveAsset(project.audio.click!)} volume={0.6} /></Sequence>
      ))}
      {project.audio.alert && cues.alert.map((c, i) => (
        <Sequence key={`a${i}`} from={fr(c)} durationInFrames={fr(1.5)} layout="none"><Audio src={resolveAsset(project.audio.alert!)} volume={0.45} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
