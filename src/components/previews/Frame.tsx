import type { ReactNode, Ref } from "react";

export default function Frame({ title, children, innerRef }: { title: string; children: ReactNode; innerRef?: Ref<HTMLDivElement> }) {
  return (
    <div className="pv frame" ref={innerRef} aria-hidden="true">
      <div className="pv-bar"><i /><i /><i /><span>{title}</span><em className="hide-sm">illustrative</em></div>
      <div className="pv-body">{children}</div>
    </div>
  );
}
