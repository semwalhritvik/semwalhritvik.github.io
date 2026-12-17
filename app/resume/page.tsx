import type { Metadata } from "next";
import PrintControls from "@/components/PrintControls";
import { experiences } from "@/data/experience";
import { education } from "@/data/education";
import { skillsData } from "@/data/skills";
import { caseStudies } from "@/data/case-studies";
import { profile } from "@/data/profile";

export const metadata: Metadata = { title: "Hritvik Semwal — Resume" };

export default function ResumePage() {
  return (
    <div className="resume-root px-4 py-8 print:p-0">
      <PrintControls />
      <article className="resume-paper mx-auto max-w-[8.5in] bg-white p-[0.5in] text-[9.5pt] leading-snug text-[#111] shadow-2xl shadow-black/50 print:max-w-none print:p-0 print:shadow-none">
        <header className="border-b border-[#bbb] pb-2">
          <h1 className="text-[20pt] font-bold tracking-tight">{profile.name}</h1>
          <p className="text-[10pt] text-[#444]">Data Scientist · ML Infrastructure · {profile.location}</p>
          <p className="text-[8.5pt] text-[#666]">
            {profile.email} · linkedin.com/in/semwalhritvik · github.com/semwalhritvik · semwalhritvik.github.io
          </p>
          <p className="text-[8.5pt] text-[#666]">{profile.workAuthorization} · {profile.availability}</p>
        </header>

        <Block title="Experience">
          {experiences.map((e) =>
            e.roles.map((r) => (
              <div key={e.company + r.title} className="mb-2">
                <div className="flex justify-between font-semibold">
                  <span>{r.title} — {e.company}, {r.location}</span>
                  <span className="font-normal text-[#555]">{r.duration}</span>
                </div>
                <ul className="ml-4 list-disc">
                  {r.role.map((b, i) => <li key={i}>{b}</li>)}
                </ul>
              </div>
            )),
          )}
        </Block>

        <Block title="Selected Projects">
          {caseStudies.map((c) => (
            <p key={c.id} className="mb-1">
              <b>{c.title}</b> — {c.resume} <span className="text-[#666]">({c.stack.slice(0, 5).join(", ")})</span>
            </p>
          ))}
        </Block>

        <Block title="Education">
          {education.map((e) => (
            <div key={e.institution + e.degree} className="mb-1 flex justify-between">
              <span><b>{e.institution}</b> — {e.degree}{e.gpa ? ` (${e.gpa})` : ""}</span>
              <span className="text-[#555]">{e.duration}</span>
            </div>
          ))}
        </Block>

        <Block title="Skills">
          {skillsData.map((c) => (
            <p key={c.category}><b>{c.category}:</b> {c.skills.map((s) => s.name).join(", ")}</p>
          ))}
        </Block>
      </article>
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-3">
      <h2 className="mb-1 border-b border-[#ddd] text-[9pt] font-bold uppercase tracking-[0.12em] text-[#333]">{title}</h2>
      {children}
    </section>
  );
}
