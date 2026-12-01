import { Button } from '@/components/common/Button';
import { experience, learning, site } from '@/lib/data';

export function Experience() {
  return (
    <section id="experience" className="common-padding! relative py-[8%]!">
      <div className="border-line grid grid-cols-12 gap-y-6 border-b pb-10">
        <h2 className="heading-1 max-sm:heading-2 col-span-full leading-[0.95] font-semibold lg:col-span-8">
          Where I&apos;ve worked /
        </h2>
        <div className="col-span-full flex items-end gap-10 lg:col-span-4 lg:justify-end">
          <p className="heading-6 text-ink-muted text-nowrap uppercase">( Experience )</p>
        </div>
      </div>

      <ol className="mt-4">
        {experience.map((job) => (
          <li
            key={`${job.company}-${job.period}`}
            className="border-line group grid grid-cols-12 gap-y-3 border-b py-8 md:gap-x-10"
          >
            <p className="text-ink-muted col-span-full font-mono text-sm uppercase md:col-span-3">
              {job.period}
              <span className="block normal-case">{job.type}</span>
            </p>
            <div className="col-span-full md:col-span-4">
              <h3 className="heading-3 leading-tight font-semibold">{job.role}</h3>
              <p className="heading-6 mt-1 font-medium">
                <span className="bg-red mr-2 inline-block size-2.5 rounded-[var(--radius-cell)] align-middle transition-transform group-hover:scale-150" />
                {job.company}
              </p>
            </div>
            <ul className="text-ink-muted col-span-full space-y-2 text-base leading-relaxed md:col-span-5">
              {job.points.map((point) => (
                <li key={point} className="flex gap-3">
                  <span aria-hidden="true" className="text-tone-400 font-mono">
                    —
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <div className="mt-20 grid grid-cols-12 gap-y-8 md:gap-x-10">
        <div className="col-span-full md:col-span-3">
          <h3 className="heading-6 text-ink-muted uppercase">( Learning )</h3>
          <p className="mt-3 text-base leading-relaxed">
            Self-taught since 2023, now studying science at university, and learning
            code × biology in public.
          </p>
          {site.cvUrl && (
            <div className="mt-6 flex">
              <Button label="Download CV" url={site.cvUrl} />
            </div>
          )}
        </div>
        <ul className="col-span-full grid gap-3 sm:grid-cols-2 md:col-span-9">
          {learning.map((item) => (
            <li
              key={item.title}
              className="bg-paper-raised border-line flex flex-col justify-between gap-6 rounded-[var(--radius-card)] border p-6"
            >
              <div>
                <p className="text-ink-muted font-mono text-xs uppercase">{item.year}</p>
                <p className="heading-5 font-display mt-2 leading-tight font-semibold">{item.title}</p>
                <p className="mt-1 font-medium">{item.place}</p>
              </div>
              <p className="text-ink-muted text-sm">{item.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
