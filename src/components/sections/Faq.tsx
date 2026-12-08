"use client";
import * as Accordion from "@radix-ui/react-accordion";
import { certifications, profile } from "@/data/content";

const Item = ({ value, title, children }: { value: string; title: string; children: React.ReactNode }) => (
  <Accordion.Item value={value} className="qa-item" data-reveal="up">
    <Accordion.Header style={{ margin: 0 }}><Accordion.Trigger className="qa-trigger">{title}</Accordion.Trigger></Accordion.Header>
    <Accordion.Content className="qa-content"><div>{children}</div></Accordion.Content>
  </Accordion.Item>
);

export default function Faq() {
  return (
    <section className="band" id="faq" aria-label="Need to know">
      <div className="in faq">
        <div>
          <h2 data-split>Need to know.</h2>
          <p className="lede" data-reveal="up">The short version, for recruiters and anyone skimming.</p>
        </div>
        <Accordion.Root type="multiple" defaultValue={["edu", "look"]}>
          <Item value="edu" title="Education">
            <dl className="kv">
              <dt>University</dt><dd>{profile.university}</dd>
              <dt>Degree</dt><dd>{profile.degree}</dd>
              <dt>Graduating</dt><dd>{profile.graduating}</dd>
              <dt>CGPA</dt><dd>{profile.cgpa}</dd>
            </dl>
          </Item>
          <Item value="look" title="What I'm looking for">
            <p>An internship where I build real product surfaces: frontend, backend, and the data layer that ties them together, not just tuning a model in a notebook.</p>
          </Item>
          <Item value="how" title="How I work">
            <p>Full-stack builder first. React on the front, Node, Flask or FastAPI on the back, a real database underneath, an API that doesn't fall over. The ML is a feature of the app, not the whole app.</p>
            <p>I care about clean, maintainable code, reusable components and interfaces that stay responsive while the heavy work runs.</p>
          </Item>
          <Item value="cert" title="Certifications">
            {certifications.map((c) => <p key={c.name}><b style={{ fontWeight: 500, color: "var(--ink)" }}>{c.name}.</b> {c.desc}</p>)}
          </Item>
        </Accordion.Root>
      </div>
    </section>
  );
}
