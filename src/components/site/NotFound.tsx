import { GlassButton } from '@/components/liquid-glass';

import { Icon } from './icons';
import { Wallpaper } from './Wallpaper';

export default function NotFound() {
  return (
    <main id="main" className="relative isolate">
      <Wallpaper />
      <section className="container-page flex min-h-[100svh] flex-col items-start justify-center gap-8 py-32">
        <p className="eyebrow">Error 404</p>
        <h1 className="font-display text-[clamp(6rem,24vw,16rem)] leading-[0.82] tracking-[-0.03em]">
          404
        </h1>
        <p className="text-muted max-w-md text-lg leading-relaxed">
          This pixel never accumulated enough charge to fire. Nothing here — but the rest of the
          sensor is still reading out.
        </p>
        <GlassButton asChild size="lg" icon={<Icon name="arrow" />}>
          <a href="/">Back home</a>
        </GlassButton>
      </section>
    </main>
  );
}
