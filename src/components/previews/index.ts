import type { ComponentType } from "react";
import type { PreviewKey } from "@/data/content";
import DeepScanPreview from "./DeepScanPreview";
import NorthstarPreview from "./NorthstarPreview";
import LunaPreview from "./LunaPreview";
import SignLearnPreview from "./SignLearnPreview";

export const previews: Record<PreviewKey, ComponentType> = {
  deepscan: DeepScanPreview,
  northstar: NorthstarPreview,
  luna: LunaPreview,
  signlearn: SignLearnPreview,
};
